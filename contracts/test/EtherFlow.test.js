const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const path = require("path");
const { pathToFileURL } = require("url");

describe("EtherFlow", function () {
  async function deploy() {
    const [alice, bob, carol] = await ethers.getSigners();
    const flow = await ethers.deployContract("EtherFlow");
    return { flow, alice, bob, carol };
  }

  describe("sendEth", function () {
    it("forwards the ETH to the recipient and records the real amount", async function () {
      const { flow, alice, bob } = await loadFixture(deploy);
      const value = ethers.parseEther("0.25");

      await expect(flow.connect(alice).sendEth(bob.address, "Lunch money", "pizza", { value })).to.changeEtherBalances(
        [alice, bob, flow],
        [-value, value, 0],
      );

      expect(await flow.transferCount()).to.equal(1n);
      const [t] = await flow.getLatest(0, 10);
      expect(t.from).to.equal(alice.address);
      expect(t.to).to.equal(bob.address);
      expect(t.amount).to.equal(value);
      expect(t.message).to.equal("Lunch money");
      expect(t.keyword).to.equal("pizza");
    });

    it("emits TransferSent with the transfer id", async function () {
      const { flow, alice, bob } = await loadFixture(deploy);
      await expect(flow.connect(alice).sendEth(bob.address, "hi", "wave", { value: 1n }))
        .to.emit(flow, "TransferSent")
        .withArgs(0n, alice.address, bob.address, 1n, "hi", "wave", (ts) => ts > 0n);
    });

    it("rejects zero amounts, bad recipients and oversized text", async function () {
      const { flow, bob } = await loadFixture(deploy);
      const flowAddress = await flow.getAddress();

      await expect(flow.sendEth(bob.address, "", "", { value: 0 })).to.be.revertedWithCustomError(flow, "ZeroAmount");
      await expect(flow.sendEth(ethers.ZeroAddress, "", "", { value: 1 })).to.be.revertedWithCustomError(
        flow,
        "InvalidRecipient",
      );
      await expect(flow.sendEth(flowAddress, "", "", { value: 1 })).to.be.revertedWithCustomError(flow, "InvalidRecipient");
      await expect(flow.sendEth(bob.address, "x".repeat(281), "", { value: 1 })).to.be.revertedWithCustomError(
        flow,
        "MessageTooLong",
      );
      await expect(flow.sendEth(bob.address, "", "k".repeat(33), { value: 1 })).to.be.revertedWithCustomError(
        flow,
        "KeywordTooLong",
      );
      // Limits are inclusive
      await expect(flow.sendEth(bob.address, "x".repeat(280), "k".repeat(32), { value: 1 })).not.to.be.reverted;
    });

    it("reverts the whole transfer (no record) if the recipient refuses ETH", async function () {
      const { flow } = await loadFixture(deploy);
      const rejecter = await ethers.deployContract("RejectsEther");
      await expect(flow.sendEth(await rejecter.getAddress(), "", "", { value: 1 })).to.be.revertedWithCustomError(
        flow,
        "PaymentFailed",
      );
      expect(await flow.transferCount()).to.equal(0n);
    });

    it("does not accept plain ETH sent to the contract", async function () {
      const { flow, alice } = await loadFixture(deploy);
      await expect(alice.sendTransaction({ to: await flow.getAddress(), value: 1 })).to.be.reverted;
    });
  });

  describe("getLatest", function () {
    async function withFive() {
      const ctx = await deploy();
      for (let i = 0; i < 5; i++) {
        await ctx.flow.sendEth(ctx.bob.address, `msg ${i}`, "", { value: BigInt(i + 1) });
      }
      return ctx;
    }

    it("returns newest first and pages with offset", async function () {
      const { flow } = await loadFixture(withFive);
      expect((await flow.getLatest(0, 2)).map((t) => t.message)).to.deep.equal(["msg 4", "msg 3"]);
      expect((await flow.getLatest(2, 2)).map((t) => t.message)).to.deep.equal(["msg 2", "msg 1"]);
      expect((await flow.getLatest(4, 10)).map((t) => t.message)).to.deep.equal(["msg 0"]);
    });

    it("handles empty and out-of-range pages", async function () {
      const { flow } = await loadFixture(withFive);
      expect(await flow.getLatest(5, 10)).to.deep.equal([]);
      expect(await flow.getLatest(0, 0)).to.deep.equal([]);
      const empty = await ethers.deployContract("EtherFlow");
      expect(await empty.getLatest(0, 10)).to.deep.equal([]);
    });

    it("caps the page size", async function () {
      const { flow } = await loadFixture(withFive);
      expect(await flow.MAX_PAGE_SIZE()).to.equal(50n);
      expect((await flow.getLatest(0, 1000)).length).to.equal(5);
    });
  });

  describe("frontend ABI", function () {
    it("matches the compiled contract", async function () {
      const file = pathToFileURL(path.join(__dirname, "../../src/lib/abi.js")).href;
      const { ETHERFLOW_ABI } = await import(file);
      const artifact = await ethers.getContractFactory("EtherFlow");
      const compiled = new Set(artifact.interface.fragments.map((f) => f.format("sighash")));
      const frontend = new ethers.Interface(ETHERFLOW_ABI).fragments.map((f) => f.format("sighash"));
      for (const sig of frontend) {
        expect(compiled.has(sig), `frontend ABI entry not in contract: ${sig}`).to.equal(true);
      }
    });
  });
});
