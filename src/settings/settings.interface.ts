export interface SettingsFiles {
  siteIcon?: Express.Multer.File[];
  siteWallpaper?: Express.Multer.File[];
  siteBanner?: Express.Multer.File[];
  casesBanner?: Express.Multer.File[];
  offersBanner?: Express.Multer.File[];
  storesBanner?: Express.Multer.File[];
  wagersBanner?: Express.Multer.File[];
  eventsBanner?: Express.Multer.File[];
  questsBanner?: Express.Multer.File[];
  rafflesBanner?: Express.Multer.File[];
  defaultBanner?: Express.Multer.File[];
  homepageBanner?: Express.Multer.File[];
  leaderboardsBanner?: Express.Multer.File[];
  siteBlockOneIcon?: Express.Multer.File[];
  siteBlockTwoIcon?: Express.Multer.File[];
  siteBlockThreeIcon?: Express.Multer.File[];
}

export interface SettingsMetadataFiles {
  favicon?: Express.Multer.File[];
  appleTouchIcon?: Express.Multer.File[];
  ogImage?: Express.Multer.File[];
}
