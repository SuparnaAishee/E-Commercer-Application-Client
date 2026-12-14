/* eslint-disable @typescript-eslint/no-unused-vars */
import TopHeader from "./TopHeader";

import HeadlineSlider from "./headlineSliders";
import AnnouncementBar from "./AnnoucementBar";
import MainHeader from "./Header";
import HeaderHeight from "./HeaderHeight";

export const Navbar = () => {
  return (
    <>
      {/* Promo strips scroll away; the logo/search row and menu stay pinned. */}
      <div className="border-b border-gray-200 bg-white">
        <AnnouncementBar />
      </div>
      <div className="border-b border-gray-200 bg-white">
        <HeadlineSlider />
      </div>
      <div id="site-header" className="sticky top-0 z-50 bg-white shadow-sm">
        <HeaderHeight targetId="site-header" />
        <TopHeader />
        <div className="border-t border-gray-200">
          <MainHeader />
        </div>
      </div>
    </>
  );
};
