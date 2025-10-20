// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title ipaymentfactory
/// @notice 支付工厂接口，定义主合约的公共事件与函数
/// @dev 所有外部合约通过该接口与工厂交互

interface ipaymentfactory {
    // =========================
    // ======== 事件 ==========
    // =========================

    /// @notice 子合约部署事件
    /// @param salt create2 的盐值（订单号+用户id）
    /// @param child 部署出的子合约地址
    event childdeployed(bytes32 indexed salt, address child, uint256 targetamount);

    /// @notice 提款事件
    /// @param salt create2 盐值
    /// @param target_amount 应收金额
    /// @param withdrawn_amount 实际提现金额
    /// @param token 代币地址（address(0) 表示原生币）
    event withdrawn(
        bytes32 indexed salt,
        uint256 target_amount,
        uint256 withdrawn_amount,
        address token
    );

    /// @notice 更新 owner（管理员地址）事件
    /// @param newowner 新的 owner 地址
    event ownerupdated(address newowner);

    /// @notice 更新 treasury（平台归集地址）事件
    /// @param newtreasury 新的归集地址
    event treasuryupdated(address newtreasury);

    /// @notice 更新 gaspayer（gas 支付者）事件
    /// @param newgaspayer 新的 gaspayer 地址
    event gaspayerupdated(address newgaspayer);

    // =========================
    // ======== 视图函数 =======
    // =========================

    /// @notice 当前管理员
    function owner() external view returns (address);

    /// @notice 平台归集地址
    function treasury() external view returns (address);

    /// @notice 支付 gas 的账户
    function gaspayer() external view returns (address);

    /// @notice 计算预测的子合约地址
    /// @param salt 订单号 / 唯一标识
    function computeaddress(bytes32 salt) external view returns (address predicted);

    /// @notice 查询子合约余额
    /// @param salt 子合约标识（订单号+用户id）
    /// @param token token 地址（address(0) 表示原生币）
    function balance(bytes32 salt, address token) external view returns (uint256);

    // =========================
    // ======== 管理函数 =======
    // =========================

    /// @notice 更新 owner（管理员地址）
    /// @param newowner 新的 owner 地址
    function updateowner(address newowner) external;

    /// @notice 更新平台归集地址
    /// @param newtreasury 新地址
    function updatetreasury(address newtreasury) external;

    /// @notice 更新 gaspayer
    /// @param newgaspayer 新地址
    function updategaspayer(address newgaspayer) external;

    // =========================
    // ======== 主要方法 =======
    // =========================

    /// @notice 部署子合约
    /// @param salt 订单号+用户id / 唯一标识
    /// @return child 部署出的子合约地址
    function deploychild(bytes32 salt, uint256 targetamount) external returns (address child);

    /// @notice 从指定子合约提取资金到 treasury
    /// @param salt 订单号
    /// @param token 代币地址（0 为 native）
    function withdraw(bytes32 salt, address token) external;
}
