// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Journal {
    struct Entry {
        string ipfsHash;
        string title;
        uint256 timestamp; // last updated
        bool isPublic;
    }

    mapping(address => Entry[]) private userEntries;

    event EntryCreated(address indexed user, uint256 index, string ipfsHash, string title, bool isPublic);
    event EntryUpdated(address indexed user, uint256 index, string ipfsHash, string title, bool isPublic);
    event EntryDeleted(address indexed user, uint256 index);

    function createEntry(string calldata ipfsHash, string calldata title, bool isPublic) external {
        userEntries[msg.sender].push(Entry(ipfsHash, title, block.timestamp, isPublic));
        emit EntryCreated(msg.sender, userEntries[msg.sender].length - 1, ipfsHash, title, isPublic);
    }

    function updateEntry(uint256 index, string calldata ipfsHash, string calldata title, bool isPublic) external {
        require(index < userEntries[msg.sender].length, "Invalid Index");
        Entry storage e = userEntries[msg.sender][index];
        e.ipfsHash = ipfsHash;
        e.title = title;
        e.isPublic = isPublic;
        e.timestamp = block.timestamp;
        emit EntryUpdated(msg.sender, index, ipfsHash, title, isPublic);
    }

    function deleteEntry(uint256 index) external {
        require(index < userEntries[msg.sender].length, "Invalid Index");

        for (uint256 i = index; i < userEntries[msg.sender].length - 1; i++) {
            userEntries[msg.sender][i] = userEntries[msg.sender][i + 1];
        }
        userEntries[msg.sender].pop();

        emit EntryDeleted(msg.sender, index);
    }

    function getEntries(address user) external view returns (Entry[] memory) {
        return userEntries[user];
    }
}
