import Image from "next/image";

// 실제 정보(대표자명, 사업자등록번호, 이메일, 영업시간)는 클라이언트한테 받으면 채워 넣기
export default function Footer() {
  return (
    <footer className="w-full border-t border-neutral-200 bg-neutral-50 px-4 py-14 sm:px-8">
      <div className="mx-auto max-w-[1100px]">
        <Image
          src="/nb_logo.png"
          alt="noble"
          width={320}
          height={89}
          className="mb-4 h-9 w-auto"
          unoptimized
        />

        <div className="space-y-1 text-sm text-neutral-500">
          <p>대표 | 이왕행 &nbsp;법인명 | (주)노블컴퍼니</p>
          <p>사업자등록번호 | 212-86-05752</p>
          <p>이메일 | noble@e-noble.kr</p>
          <p>문의 | 02-474-1941</p>
          <p>홈페이지 | https://e-noble.kr </p>
        </div>

        <p className="mt-6 text-xs text-neutral-400">
          Copyright ©2026.NOBLE.co. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
