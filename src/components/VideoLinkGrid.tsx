"use client";

import Image from "next/image";

const videoLinks = [
  {
    label: "뷰티·디바이스",
    url: "https://www.youtube.com/playlist?list=PLCihL8niZUGQ",
    image: "/button_img/디자인 포폴 홈페이지_버튼 1.png",
  },
  {
    label: "브랜딩·롱폼",
    url: "https://www.youtube.com/playlist?list=PLazy7ifZPPYc",
    image: "/button_img/디자인 포폴 홈페이지_버튼 2.png",
  },
  {
    label: "식음료",
    url: "https://www.youtube.com/playlist?list=PLePSDNxDNnIQ",
    image: "/button_img/디자인 포폴 홈페이지_버튼 3.png",
  },
  {
    label: "옥외광고",
    url: "https://www.youtube.com/playlist?list=PLPeA_ktTAdzs",
    image: "/button_img/디자인 포폴 홈페이지_버튼 4.png",
  },
  {
    label: "현장 스케치",
    url: "https://www.youtube.com/playlist?list=PLa4PCbHK84Dg",
    image: "/button_img/디자인 포폴 홈페이지_버튼 5.png",
  },
  {
    label: "AI 제작",
    url: "https://www.youtube.com/playlist?list=PLN9UZxGbqJ4k",
    image: "/button_img/디자인 포폴 홈페이지_버튼 6.png",
  },
];

export default function VideoLinkGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {videoLinks.map((video) => (
        <a
          key={video.label}
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block overflow-hidden rounded-xl transition-opacity hover:opacity-90"
          style={{ aspectRatio: "720 / 240" }}
        >
          <Image
            src={video.image}
            alt={video.label}
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover"
            quality={100}
          />
        </a>
      ))}
    </div>
  );
}
