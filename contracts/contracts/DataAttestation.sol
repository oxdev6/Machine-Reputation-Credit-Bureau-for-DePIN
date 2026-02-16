// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DataAttestation
 * @notice Oracles sign report hashes; store to prevent tampering.
 */
interface IDataAttestation {
    event Attested(bytes32 indexed reportHash, address indexed attester, uint256 timestamp);

    function attest(bytes32 reportHash, uint256 nonce) external;

    function isAttested(bytes32 reportHash) external view returns (bool);

    function getAttestation(bytes32 reportHash)
        external
        view
        returns (address attester, uint256 timestamp);
}
