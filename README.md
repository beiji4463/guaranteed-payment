# Guaranteed Payment 智能合约部署说明

本项目基于 **Hardhat** 构建，包含工厂合约、子合约及接口定义。

---

##  一、环境要求

* Node.js >= 20.0.0（推荐使用 v22.19.0，已验证可用）
* npm >= 9.0.0（推荐使用 v10.9.3）
* Git
* 可访问的以太坊 RPC 服务（Alchemy / Infura / Ankr 等）

---

## 二、安装依赖

### 1.克隆项目

```bash
git clone http://54.150.41.69/dex-chain/guaranteed-payment.git
cd guaranteed-payment
```

### 2.安装依赖

```bash
npm install
```

npm 会根据 `package.json` 自动安装 Hardhat、Ethers、dotenv 等所有依赖。

---

## 三、配置环境变量

### 1.创建 `.env` 文件

复制模板：

```bash
cp .env.example .env
```

### 2.填写环境变量

```bash
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/xxxxxx
ETHERSCAN_API_KEY=你的etherscan_api_key
PRIVATE_KEY=0x你的部署私钥
# 收款地址（Treasury）
TREASURY_ADDRESS=0x000000000000000000000000000000000000dEaD
# Gas 费用支付者地址（Gas Payer）
GAS_PAYER_ADDRESS=0x000000000000000000000000000000000000beef
```

---

## 四、部署合约

### 1.部署到 Sepolia 测试网

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

示例输出：

```
部署人地址: 0x1234...
部署完成: 0xABCD...
```

### 2.部署到主网并验证

```bash
npx hardhat run scripts/deploy.js --network mainnet
npx hardhat verify --network mainnet contract_address treasury_address gas_payer_address bytecode
```

bytecode在artifacts/contracts/paymentfactory.json的最下面，要加""

---

## 五、项目结构说明

```
contracts/          智能合约源码
scripts/            部署脚本
test/               测试脚本
hardhat.config.js   Hardhat 配置文件
.env.example        环境变量模板
package.json        npm 依赖清单
README.md           部署说明
```

---

## 六、完整部署流程总览

```bash
# 第一次使用
git clone http://54.150.41.69/dex-chain/guaranteed-payment.git
cd guaranteed-payment
npm install
cp .env.example .env
# 填写 RPC、API key、私钥、 treasury和gaspay地址
npx hardhat run scripts/deploy.js --network mainnet
npx hardhat verify --network mainnet contract_address treasury_address gas_payer_address bytecode
```
