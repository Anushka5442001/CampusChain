// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title AchievementBadges
 * @dev ERC-1155 Multi-Token Standard for Achievement Badges
 */
contract AchievementBadges is ERC1155, Ownable {
    using Strings for uint256;

    string private _baseURI;
    
    // Mapping from token ID to badge metadata
    mapping(uint256 => BadgeMetadata) public badgeMetadata;
    
    struct BadgeMetadata {
        string name;
        string description;
        string image;
        string badgeType;
        string event;
    }

    constructor(string memory baseURI) ERC1155(baseURI) Ownable(msg.sender) {
        _baseURI = baseURI;
        
        // Initialize some default badges
        _initializeDefaultBadges();
    }

    /**
     * @dev Initialize default badge types
     */
    function _initializeDefaultBadges() private {
        badgeMetadata[1] = BadgeMetadata({
            name: "Top Coder",
            description: "Awarded for exceptional coding skills and achievements",
            image: "https://example.com/badges/top-coder.png",
            badgeType: "Achievement",
            event: "Hackathon"
        });
        
        badgeMetadata[2] = BadgeMetadata({
            name: "Cultural Volunteer",
            description: "Recognized for outstanding contribution to cultural events",
            image: "https://example.com/badges/cultural-volunteer.png",
            badgeType: "Certificate",
            event: "Cultural Fest"
        });
        
        badgeMetadata[3] = BadgeMetadata({
            name: "Course Completion",
            description: "Successfully completed a specialized course",
            image: "https://example.com/badges/course-completion.png",
            badgeType: "Certificate",
            event: "Academic"
        });
    }

    /**
     * @dev Mint a badge to a student (only owner/admin)
     */
    function mintBadge(
        address to,
        uint256 tokenId,
        uint256 amount,
        bytes memory data
    ) public onlyOwner {
        require(badgeMetadata[tokenId].name.length > 0, "Badge type does not exist");
        _mint(to, tokenId, amount, data);
    }

    /**
     * @dev Batch mint badges
     */
    function mintBatch(
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) public onlyOwner {
        _mintBatch(to, ids, amounts, data);
    }

    /**
     * @dev Create a new badge type
     */
    function createBadgeType(
        uint256 tokenId,
        string memory name,
        string memory description,
        string memory image,
        string memory badgeType,
        string memory event
    ) public onlyOwner {
        badgeMetadata[tokenId] = BadgeMetadata({
            name: name,
            description: description,
            image: image,
            badgeType: badgeType,
            event: event
        });
    }

    /**
     * @dev Get badge metadata
     */
    function getBadgeMetadata(uint256 tokenId) public view returns (BadgeMetadata memory) {
        return badgeMetadata[tokenId];
    }

    /**
     * @dev Get all badges owned by an address
     */
    function getOwnedBadges(address account) public view returns (uint256[] memory, uint256[] memory) {
        // This is a simplified version - in production, you'd track this more efficiently
        uint256[] memory ids = new uint256[](10);
        uint256[] memory amounts = new uint256[](10);
        uint256 count = 0;
        
        for (uint256 i = 1; i <= 10; i++) {
            if (balanceOf(account, i) > 0) {
                ids[count] = i;
                amounts[count] = balanceOf(account, i);
                count++;
            }
        }
        
        // Resize arrays
        uint256[] memory finalIds = new uint256[](count);
        uint256[] memory finalAmounts = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            finalIds[i] = ids[i];
            finalAmounts[i] = amounts[i];
        }
        
        return (finalIds, finalAmounts);
    }

    /**
     * @dev Update base URI
     */
    function setURI(string memory newuri) public onlyOwner {
        _setURI(newuri);
        _baseURI = newuri;
    }

    /**
     * @dev Override uri function
     */
    function uri(uint256 tokenId) public view override returns (string memory) {
        return string(abi.encodePacked(_baseURI, tokenId.toString(), ".json"));
    }
}

