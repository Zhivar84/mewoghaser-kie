import type { StoryPreviewItem } from "./StoryCardPreview";
export const SAMPLE_STORIES: StoryPreviewItem[] = [
  {
    id: "sample-1",
    tag: "شکست عشقی",
    timeAgo: "۲ ساعت پیش",
    title: "بعد از ۲ سال رابطه، سر یه سوءتفاهم کوچیک بلاکم کرد",
    body: "قرار بود آخر هفته همو ببینیم ولی به خاطر کارم مجبور شدم دو ساعت دیرتر برم. قبلش هم خبر دادم اما گفت براش اولویت نیستم و همه‌چیز رو تموم کرد. الان نمی‌دونم من مقصرم یا اون زیادی سخت گرفته.",
    initialVotes: {
      GIRL: 18,
      BOY: 9,
      BOTH: 24,
      NOT_ENOUGH_INFO: 11,
      NO_OPINION: 4,
    },
    commentsCount: 14,
  },
  {
    id: "sample-2",
    tag: "دوراهی رابطه",
    timeAgo: "۵ ساعت پیش",
    title: "پسورد گوشیم رو می‌خواست و من ندادم، قهر کرد",
    body: "هیچ چیز پنهانی ندارم ولی حس می‌کنم حریم شخصی باید بمونه. از اون روز می‌گه حتماً یه چیزی رو قایم می‌کنی. به نظرتون حق با کیه؟",
    initialVotes: {
      GIRL: 31,
      BOY: 7,
      BOTH: 12,
      NOT_ENOUGH_INFO: 6,
      NO_OPINION: 3,
    },
    commentsCount: 22,
  },
];
