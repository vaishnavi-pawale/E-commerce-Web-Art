export function AnnouncementBar() {
  const marqueeText =
    'Secure payments via Razorpay (UPI, Cards & international cards accepted) · Please expect your order to be shipped after a week .   ✦   Tiny hand-illustrated treasures packed with love from home   ✦   '

  return (
    <div className="w-full">
      {/* Top dark forest announcement bar */}
      <div className="bg-forest text-[#f7f3ee] h-[38px] flex items-center justify-center px-4 text-center">
        <p className="font-serif text-[13px] sm:text-[13.5px] tracking-[0.015em] leading-none">
          Welcome to The orange boy memory shop, tiny treasures for hearts that miss home
        </p>
      </div>

      {/* Second blush scrolling announcement bar */}
      <div className="bg-blush-soft border-b border-[#eadcdc] h-[38px] flex items-center overflow-hidden">
        <div className="marquee-track text-[12.5px] sm:text-[13px] text-[#4c423f] tracking-[0.01em] whitespace-nowrap">
          <span className="pr-16">{marqueeText}</span>
          <span className="pr-16">{marqueeText}</span>
          <span className="pr-16">{marqueeText}</span>
          <span className="pr-16">{marqueeText}</span>
        </div>
      </div>
    </div>
  )
}
