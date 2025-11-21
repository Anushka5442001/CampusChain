const hre = require("hardhat");

async function main() {
  console.log("Deploying contracts to Flow EVM Testnet...\n");

  // Deploy Student ID SBT
  console.log("Deploying StudentIDSBT...");
  const StudentIDSBT = await hre.ethers.getContractFactory("StudentIDSBT");
  const studentIDSBT = await StudentIDSBT.deploy(
    "CampusChain Student ID",
    "CCSBT",
    "https://api.campuschain.io/metadata/sbt/"
  );
  await studentIDSBT.waitForDeployment();
  console.log("StudentIDSBT deployed to:", await studentIDSBT.getAddress());

  // Deploy CampusCoin
  console.log("\nDeploying CampusCoin...");
  const CampusCoin = await hre.ethers.getContractFactory("CampusCoin");
  const campusCoin = await CampusCoin.deploy();
  await campusCoin.waitForDeployment();
  console.log("CampusCoin deployed to:", await campusCoin.getAddress());

  // Deploy Achievement Badges
  console.log("\nDeploying AchievementBadges...");
  const AchievementBadges = await hre.ethers.getContractFactory("AchievementBadges");
  const achievementBadges = await AchievementBadges.deploy(
    "https://api.campuschain.io/metadata/badges/"
  );
  await achievementBadges.waitForDeployment();
  console.log("AchievementBadges deployed to:", await achievementBadges.getAddress());

  console.log("\n✅ All contracts deployed successfully!");
  console.log("\nUpdate your .env file with these addresses:");
  console.log(`STUDENT_ID_CONTRACT=${await studentIDSBT.getAddress()}`);
  console.log(`CAMPUS_COIN_CONTRACT=${await campusCoin.getAddress()}`);
  console.log(`ACHIEVEMENT_BADGES_CONTRACT=${await achievementBadges.getAddress()}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

