// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./ipaymentfactory.sol";

/// @title paymentfactorybase
/// @notice 抽象 base
/// @dev 不实现外部接口
abstract contract paymentfactorybase is ReentrancyGuard, ipaymentfactory {
    // ------------------------
    // 状态变量
    // ------------------------
    address public owner;                     // 管理员
    address public treasury;                  // 平台归集地址
    address public gaspayer;                  // gas payer
    bytes  public childBytecode;              // 子合约 bytecode

    mapping(bytes32 => address) public children; // salt => child address
    mapping(bytes32 => uint256) public target_amount; // salt => 应收金额
    mapping(bytes32 => mapping(address => uint256)) public withdrawn_amount; // salt => token => 已提现

    // ------------------------
    // 构造
    // ------------------------
    /// @param _treasury 平台归集地址
    /// @param _gaspayer gas payer 地址
    constructor(address _treasury, address _gaspayer) {
        require(_treasury != address(0), "base: invalid treasury");
        require(_gaspayer != address(0), "base: invalid gaspayer");
        owner = msg.sender;
        treasury = _treasury;
        gaspayer = _gaspayer;
    }

    // ------------------------
    // internal setter for child bytecode (final must call this)
    // ------------------------
    function _setchildbytecode(bytes memory b) internal {
        require(b.length != 0, "base: empty child bytecode");
        childBytecode = b;
    }

    // ------------------------
    // internal setter for target amount (optional helper)
    // ------------------------
    function _settargetamount(bytes32 salt, uint256 amount) internal {
        target_amount[salt] = amount;
    }

    // ------------------------
    // internal getter helper
    // ------------------------
    function _getchild(bytes32 salt) internal view returns (address) {
        return children[salt];
    }

    // ------------------------
    // _deploychild: internal create2 deploy
    // - returns deployed address
    // ------------------------
    function _deploychild(bytes32 salt, uint256 targetamount) internal returns (address child) {
        require(children[salt] == address(0), "base: child exists");
        require(childBytecode.length != 0, "base: childBytecode not set");

        bytes memory bytecode = childBytecode;
        assembly {
            child := create2(0, add(bytecode, 0x20), mload(bytecode), salt)
            if iszero(child) {
                revert(0, 0)
            }
        }

        children[salt] = child;
        _settargetamount(salt, targetamount);
        emit childdeployed(salt, child, targetamount);
        return child;
    }

    // ------------------------
    // _computeaddress: internal view helper for create2 predict
    // ------------------------
    function _computeaddress(bytes32 salt) internal view returns (address predicted) {
        bytes32 h = keccak256(childBytecode);
        bytes32 hash = keccak256(abi.encodePacked(bytes1(0xff), address(this), salt, h));
        predicted = address(uint160(uint256(hash)));
    }

    // ------------------------
    // _balance: internal view, token==address(0) => native
    // ------------------------
    function _balance(bytes32 salt, address token) internal view returns (uint256) {
        address child = _computeaddress(salt);
        require(child != address(0), "base: no child");

        if (token == address(0)) {
            return child.balance;
        } else {
            // balanceOf(address) selector = 0x70a08231
            (bool success, bytes memory data) = token.staticcall(abi.encodeWithSelector(0x70a08231, child));
            require(success, "base: balance query failed");
            return abi.decode(data, (uint256));
        }
    }

    // ------------------------
    // _withdraw: internal -> 调用 child.withdraw(treasury, amount, token)
    // - 返回实际提取数额
    // ------------------------
    function _withdraw(bytes32 salt, address token) internal nonReentrant returns (uint256) {
        address child = children[salt];
        require(child != address(0), "base: no child");

        uint256 bal;
        if (token == address(0)) {
            bal = child.balance;
        } else {
            (bool s, bytes memory d) = token.staticcall(abi.encodeWithSelector(0x70a08231, child));
            require(s, "base: balance query failed");
            bal = abi.decode(d, (uint256));
        }

        require(bal > 0, "base: empty");

        // 调用 child.withdraw(treasury, bal, token)
        (bool ok, ) = child.call(abi.encodeWithSignature("withdraw(address,uint256,address)", treasury, bal, token));
        require(ok, "base: child withdraw failed");

        withdrawn_amount[salt][token] += bal;

        // emit base-level event
        emit withdrawn(salt, target_amount[salt], withdrawn_amount[salt][token], token);

        return bal;
    }

    // ------------------------
    // 权限相关 internal 更新方法
    // ------------------------
    function _updateowner(address newowner) internal {
        require(newowner != address(0), "base: invalid owner");
        owner = newowner;
        emit ownerupdated(newowner);
    }

    function _updatetreasury(address newtreasury) internal {
        require(newtreasury != address(0), "base: invalid treasury");
        treasury = newtreasury;
        emit treasuryupdated(newtreasury);
    }

    function _updategasPayer(address newgaspayer) internal {
        require(newgaspayer != address(0), "base: invalid gasPayer");
        gaspayer = newgaspayer;
        emit gaspayerupdated(newgaspayer);
    }
}
