// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title StudentIDSBT
 * @dev SoulBound Token (SBT) for Student Identity - Non-transferable ERC-721
 */
contract StudentIDSBT is ERC721, ERC721Enumerable, Ownable {
    using Strings for uint256;

    uint256 private _tokenIdCounter;
    string private _baseTokenURI;
    
    // Mapping from token ID to student metadata
    mapping(uint256 => StudentData) public studentData;
    
    struct StudentData {
        string name;
        string course;
        uint256 year;
        string branch;
        string[] clubs;
    }

    constructor(
        string memory name,
        string memory symbol,
        string memory baseURI
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _baseTokenURI = baseURI;
        _tokenIdCounter = 1;
    }

    /**
     * @dev Mint a new SBT to a student (only owner/admin can mint)
     */
    function mintStudentID(
        address to,
        string memory name,
        string memory course,
        uint256 year,
        string memory branch,
        string[] memory clubs
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        studentData[tokenId] = StudentData({
            name: name,
            course: course,
            year: year,
            branch: branch,
            clubs: clubs
        });
        
        _safeMint(to, tokenId);
        return tokenId;
    }

    /**
     * @dev Override _update to prevent transfers (SoulBound)
     */
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        address from = _ownerOf(tokenId);
        // Allow minting (from == address(0))
        if (from == address(0)) {
            return super._update(to, tokenId, auth);
        }
        // Revert all other transfers (SoulBound)
        revert("SoulBound: Token is non-transferable");
    }

    /**
     * @dev Override supportsInterface
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    /**
     * @dev Get token URI for metadata
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return string(abi.encodePacked(_baseTokenURI, tokenId.toString(), ".json"));
    }

    /**
     * @dev Get student data by token ID
     */
    function getStudentData(uint256 tokenId) public view returns (StudentData memory) {
        _requireOwned(tokenId);
        return studentData[tokenId];
    }

    /**
     * @dev Check if address has a student ID
     */
    function hasStudentID(address account) public view returns (bool) {
        return balanceOf(account) > 0;
    }

    /**
     * @dev Get token ID for an address (assumes one token per address)
     */
    function getTokenId(address account) public view returns (uint256) {
        require(hasStudentID(account), "No SBT found for this address");
        // In a real implementation, you'd track this mapping
        // For simplicity, we'll use tokenOfOwnerByIndex
        return tokenOfOwnerByIndex(account, 0);
    }

    /**
     * @dev Update base URI
     */
    function setBaseURI(string memory baseURI) public onlyOwner {
        _baseTokenURI = baseURI;
    }
}

