// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "erc721a/contracts/ERC721A.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract CoolYeti is ERC721A, Ownable, ReentrancyGuard {
    using Strings for uint256;

    uint256 public maxSupply = 8888;
    uint256 public whitelistPrice = 5e17; // 0.5 AVAX
    uint256 public publicPrice = 1e18; // 1 AVAX

    uint256 public maxPerWalletWhitelist = 3;
    uint256 public maxPerWalletPublic = 5;

    bytes32 public merkleRoot;
    // Whitelist explícita opcional (carga on-chain por lotes)
    mapping(address => bool) public isWhitelistedExplicit;
    bool public whitelistActive;
    bool public publicActive;
    bool public paused;

    string private baseTokenURI;

    mapping(address => uint256) public whitelistMintedBy;
    mapping(address => uint256) public publicMintedBy;

    event SetMerkleRoot(bytes32 root);
    event SetWhitelistExplicit(address indexed operator, uint256 updated, bool allowed);
    event SetBaseURI(string baseURI);
    event SetPrices(uint256 whitelistPrice, uint256 publicPrice);
    event ToggledPhases(bool whitelistActive, bool publicActive);
    event SetMaxSupply(uint256 maxSupply);
    event Paused(bool isPaused);

    constructor(string memory baseURI_) ERC721A("Avax Cool Yeti", "ACY") Ownable(msg.sender) {
        baseTokenURI = baseURI_;
    }

    modifier whenNotPaused() {
        require(!paused, "Paused");
        _;
    }

    function totalMinted() public view returns (uint256) {
        return totalSupply();
    }

    function setMerkleRoot(bytes32 _root) external onlyOwner {
        merkleRoot = _root;
        emit SetMerkleRoot(_root);
    }

    // Cargar/actualizar whitelist on-chain en lotes. Costo de gas proporcional al tamaño.
    function setWhitelistAddresses(address[] calldata addrs, bool allowed) external onlyOwner {
        uint256 len = addrs.length;
        for (uint256 i = 0; i < len; i++) {
            isWhitelistedExplicit[addrs[i]] = allowed;
        }
        emit SetWhitelistExplicit(msg.sender, len, allowed);
    }

    function setBaseURI(string calldata _base) external onlyOwner {
        baseTokenURI = _base;
        emit SetBaseURI(_base);
    }

    function setPrices(uint256 _whitelistPrice, uint256 _publicPrice) external onlyOwner {
        whitelistPrice = _whitelistPrice;
        publicPrice = _publicPrice;
        emit SetPrices(_whitelistPrice, _publicPrice);
    }

    function setWhitelistPrice(uint256 _price) external onlyOwner {
        whitelistPrice = _price;
        emit SetPrices(whitelistPrice, publicPrice);
    }

    function setPublicPrice(uint256 _price) external onlyOwner {
        publicPrice = _price;
        emit SetPrices(whitelistPrice, publicPrice);
    }

    function setSupply(uint256 _newMaxSupply) external onlyOwner {
        require(_newMaxSupply >= totalSupply(), "below minted");
        maxSupply = _newMaxSupply;
        emit SetMaxSupply(_newMaxSupply);
    }

    function setLimits(uint256 _wlMax, uint256 _pubMax) external onlyOwner {
        maxPerWalletWhitelist = _wlMax;
        maxPerWalletPublic = _pubMax;
    }

    function togglePhases(bool _whitelistActive, bool _publicActive) external onlyOwner {
        whitelistActive = _whitelistActive;
        publicActive = _publicActive;
        emit ToggledPhases(_whitelistActive, _publicActive);
    }

    function pause() external onlyOwner { paused = true; emit Paused(true); }
    function unpause() external onlyOwner { paused = false; emit Paused(false); }

    function mintWhitelist(uint256 quantity, bytes32[] calldata proof) external payable nonReentrant whenNotPaused {
        require(whitelistActive, "WL closed");
        require(quantity > 0, "qty=0");
        require(totalSupply() + quantity <= maxSupply, "Exceeds supply");
        require(msg.value == whitelistPrice * quantity, "Bad value");
        require(whitelistMintedBy[msg.sender] + quantity <= maxPerWalletWhitelist, "WL limit");
        require(_isWhitelisted(msg.sender, proof), "Not whitelisted");

        _mintMultiple(msg.sender, quantity);
        whitelistMintedBy[msg.sender] += quantity;
    }

    function mintPublic(uint256 quantity) external payable nonReentrant whenNotPaused {
        require(publicActive, "Public closed");
        require(quantity > 0, "qty=0");
        require(totalSupply() + quantity <= maxSupply, "Exceeds supply");
        require(msg.value == publicPrice * quantity, "Bad value");
        require(publicMintedBy[msg.sender] + quantity <= maxPerWalletPublic, "Public limit");

        _mintMultiple(msg.sender, quantity);
        publicMintedBy[msg.sender] += quantity;
    }

    function _isWhitelisted(address account, bytes32[] calldata proof) internal view returns (bool) {
        // Si está permitido explícitamente, no requiere proof
        if (isWhitelistedExplicit[account]) return true;
        // Si hay merkleRoot configurado, validar proof
        if (merkleRoot != bytes32(0)) {
            bytes32 leaf = keccak256(abi.encodePacked(account));
            return MerkleProof.verifyCalldata(proof, merkleRoot, leaf);
        }
        return false;
    }

    function _mintMultiple(address to, uint256 quantity) internal {
        _mint(to, quantity);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        if (!_exists(tokenId)) revert URIQueryForNonexistentToken();
        if (bytes(baseTokenURI).length == 0) return "";
        return string(abi.encodePacked(baseTokenURI, tokenId.toString(), ".json"));
    }

    function withdraw(address payable to) external onlyOwner nonReentrant {
        require(to != address(0), "zero");
        (bool ok, ) = to.call{value: address(this).balance}("");
        require(ok, "withdraw failed");
    }
}


