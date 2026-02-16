// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AccessManager
 * @notice Defines who can write (update scores, attest, register).
 */
interface IAccessManager {
    event WriterSet(address indexed account, bool allowed);
    event AttesterSet(address indexed account, bool allowed);

    function setWriter(address account, bool allowed) external;

    function setAttester(address account, bool allowed) external;

    function isWriter(address account) external view returns (bool);

    function isAttester(address account) external view returns (bool);
}
