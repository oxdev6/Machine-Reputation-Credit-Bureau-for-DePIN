// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../DataAttestation.sol";
import "./AccessManager.sol";

/**
 * @title DataAttestation
 * @notice Oracles attest report hashes. Only attesters (set in AccessManager) can attest.
 */
contract DataAttestation is IDataAttestation {
    AccessManager public accessManager;
    mapping(bytes32 => Attestation) private _attestations;

    struct Attestation {
        address attester;
        uint256 timestamp;
    }

    error NotAttester();
    error AlreadyAttested();

    modifier onlyAttester() {
        if (!accessManager.isAttester(msg.sender)) revert NotAttester();
        _;
    }

    constructor(address _accessManager) {
        accessManager = AccessManager(payable(_accessManager));
    }

    function attest(bytes32 reportHash, uint256 nonce) external onlyAttester {
        bytes32 key = keccak256(abi.encodePacked(reportHash, nonce));
        if (_attestations[reportHash].timestamp != 0) revert AlreadyAttested();
        _attestations[reportHash] = Attestation({ attester: msg.sender, timestamp: block.timestamp });
        emit Attested(reportHash, msg.sender, block.timestamp);
    }

    function isAttested(bytes32 reportHash) external view returns (bool) {
        return _attestations[reportHash].timestamp != 0;
    }

    function getAttestation(bytes32 reportHash)
        external
        view
        returns (address attester, uint256 timestamp)
    {
        Attestation storage a = _attestations[reportHash];
        return (a.attester, a.timestamp);
    }
}
