// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title EtherFlow
/// @notice Send ETH to anyone with a short message, and keep a public, verifiable log of every transfer.
/// @dev The amount recorded is always msg.value, so a transfer can never be logged with a fake amount,
///      and payment + record happen in one transaction (they succeed or fail together).
contract EtherFlow {
    struct Transfer {
        address from;
        address to;
        uint256 amount;
        uint64 timestamp;
        string message;
        string keyword;
    }

    uint256 public constant MAX_MESSAGE_LENGTH = 280;
    uint256 public constant MAX_KEYWORD_LENGTH = 32;
    uint256 public constant MAX_PAGE_SIZE = 50;

    Transfer[] private _transfers;

    event TransferSent(
        uint256 indexed id,
        address indexed from,
        address indexed to,
        uint256 amount,
        string message,
        string keyword,
        uint64 timestamp
    );

    error InvalidRecipient();
    error ZeroAmount();
    error MessageTooLong();
    error KeywordTooLong();
    error PaymentFailed();

    /// @notice Send the attached ETH to `to` and record the transfer.
    function sendEth(address payable to, string calldata message, string calldata keyword) external payable returns (uint256 id) {
        if (to == address(0) || to == address(this)) revert InvalidRecipient();
        if (msg.value == 0) revert ZeroAmount();
        if (bytes(message).length > MAX_MESSAGE_LENGTH) revert MessageTooLong();
        if (bytes(keyword).length > MAX_KEYWORD_LENGTH) revert KeywordTooLong();

        // Effects before interaction (checks-effects-interactions).
        id = _transfers.length;
        uint64 timestamp = uint64(block.timestamp);
        _transfers.push(Transfer(msg.sender, to, msg.value, timestamp, message, keyword));
        emit TransferSent(id, msg.sender, to, msg.value, message, keyword, timestamp);

        (bool ok, ) = to.call{value: msg.value}("");
        if (!ok) revert PaymentFailed(); // reverts the record too
    }

    /// @notice Total number of transfers ever recorded.
    function transferCount() external view returns (uint256) {
        return _transfers.length;
    }

    /// @notice Recent transfers, newest first. `offset` 0 is the newest transfer.
    function getLatest(uint256 offset, uint256 limit) external view returns (Transfer[] memory page) {
        uint256 total = _transfers.length;
        if (offset >= total || limit == 0) return new Transfer[](0);
        if (limit > MAX_PAGE_SIZE) limit = MAX_PAGE_SIZE;

        uint256 available = total - offset;
        uint256 size = available < limit ? available : limit;
        page = new Transfer[](size);
        for (uint256 i = 0; i < size; i++) {
            page[i] = _transfers[total - 1 - offset - i];
        }
    }
}
