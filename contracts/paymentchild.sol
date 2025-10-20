// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface ipaymentfactory {
    function treasury() external view returns (address);
}

contract paymentchild is ReentrancyGuard {
    address public immutable factory;

    constructor() {
        factory = msg.sender;
    }

    modifier onlyfactory() {
        require(msg.sender == factory, "paymentchild: not factory");
        _;
    }

    /// @notice 安全转 ERC20 / 兼容 non-standard token
    function _safe_erc20_transfer(address token, address to, uint256 amount) internal returns (bool) {
        // selector for transfer(address,uint256) == 0xa9059cbb
        (bool success, bytes memory data) = token.call(abi.encodeWithSelector(0xa9059cbb, to, amount));
        if (!success) return false;
        if (data.length == 0) return true; // non-standard ERC20 (no return) -> treat as success
        return abi.decode(data, (bool));
    }

    /// @notice factory 调用，将 amount（指定 token 或 native）转到 treasury（to）
    /// token == address(0) 表示 native ETH
    function withdraw(address to, uint256 amount, address token) external onlyfactory nonReentrant {
        require(to != address(0), "paymentchild: invalid to");
        require(amount > 0, "paymentchild: zero amount");

        if (token == address(0)) {
            // native coin 转账
            (bool ok, ) = payable(to).call{value: amount}("");
            require(ok, "paymentchild: native transfer failed");
        } else {
            bool ok = _safe_erc20_transfer(token, to, amount);
            require(ok, "paymentchild: erc20 transfer failed");
        }
    }

    /// @notice 便利方法：返回 factory 中设置的 treasury 地址
    function gettreasury() external view returns (address) {
        return ipaymentfactory(factory).treasury();
    }

    // allow receiving eth (so pre-funding via normal transfer works)
    receive() external payable {}
}
