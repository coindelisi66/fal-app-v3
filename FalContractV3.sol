// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FalContractV3 {
    address public owner;
    address public collectionAddress = 0x7e40D8590Dd878F96F0582F038aC9f2d31A80820; // Senin cüzdan
    uint256 public constant FAL_FEE = 0.0003 ether; // 0.0003 ETH
    mapping(address => string) public falResults; // Kullanıcı fal sonucu

    event PaymentReceived(address user, uint256 amount, string falType);

    constructor() {
        owner = msg.sender;
    }

    // Kullanıcı fal için ödeme yapar
    function requestFal(string memory falType, string memory falResult) external payable {
        require(msg.value == FAL_FEE, "Tam 0.0003 ETH gonder");
        falResults[msg.sender] = falResult;

        // Tüm ödeme collectionAddress'e (senin cüzdan) gider
        (bool sent, ) = collectionAddress.call{value: msg.value}("");
        require(sent, "Odeme gonderilemedi");

        emit PaymentReceived(msg.sender, msg.value, falType);
    }

    // Kontrat bakiyesini owner çeker (hata durumunda)
    function withdraw() external {
        require(msg.sender == owner, "Sadece owner");
        (bool sent, ) = owner.call{value: address(this).balance}("");
        require(sent, "Cekim basarisiz");
    }

    // Kullanıcının fal sonucunu getir
    function getFalResult(address user) external view returns (string memory) {
        return falResults[user];
    }
}