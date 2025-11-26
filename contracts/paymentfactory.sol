// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/Pausable.sol";
import "./paymentfactorybase.sol";
import "./ipaymentfactory.sol";

/// @title paymentfactory
/// @notice 最终工厂层
/// @dev 所有核心逻辑均在 base 层
contract paymentfactory is ipaymentfactory, paymentfactorybase, Pausable {
    // ------------------------
    // 修饰器
    // ------------------------
    modifier onlyowner() {
        require(msg.sender == owner, "factory: not owner");
        _;
    }

    modifier onlygaspayer() {
        require(msg.sender == gaspayer, "factory: not gaspayer");
        _;
    }

    // ------------------------
    // 构造函数
    // ------------------------
    constructor(
        address _treasury,
        address _gaspayer,
        bytes memory _childBytecode
    ) paymentfactorybase(_treasury, _gaspayer) {
        _setchildbytecode(_childBytecode);
    }

    // ------------------------
    // 外部接口
    // ------------------------

    function pause() external onlyowner {
        _pause();
    }

    function unpause() external onlyowner {
        _unpause();
    }

    /// @notice 部署子合约
    /// @inheritdoc ipaymentfactory
    function deploychild(bytes32 salt, uint256 targetamount) external onlygaspayer whenNotPaused returns (address) {
        return _deploychild(salt, targetamount);
    }

    /// @notice 提款（调用子合约 withdraw）
    function withdraw(bytes32 salt, address token) external onlygaspayer whenNotPaused {
        _withdraw(salt, token);
    }

    /// @notice 计算预测子合约地址
    function computeaddress(bytes32 salt) external view returns (address) {
        return _computeaddress(salt);
    }

    /// @notice 查询子合约余额
    function balance(bytes32 salt, address token) external view returns (uint256) {
        return _balance(salt, token);
    }

    /// @notice 更新 owner
    function updateowner(address newowner) external onlyowner {
        _updateowner(newowner);
    }

    /// @notice 更新 treasury
    function updatetreasury(address newtreasury) external onlyowner {
        _updatetreasury(newtreasury);
    }

    /// @notice 更新 gaspayer
    function updategaspayer(address newgaspayer) external onlyowner {
        _updategasPayer(newgaspayer);
    }
}
