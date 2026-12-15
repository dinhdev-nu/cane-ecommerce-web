import type { Locale } from "@/lib/storefront-locale";

type TextPair = [string, string];

const en = {
  hero: {
    kicker: ["Our", "Story"] satisfies TextPair,
    heading: ["Rooted in", "Goodness"] satisfies TextPair,
    body: "One familiar plant. More ways to enjoy it. That’s where the CANE story begins.",
  },
  joy: {
    heading: ["From Cane", "to Joy"] satisfies TextPair,
    alt: "A farmer gathering sugarcane beside CANE juice and sweet treats",
    body: "A fresh sip. A spoonful of syrup. A little sweet treat. From one familiar plant, CANE finds more ways to brighten everyday moments.",
  },
  roots: {
    heading: ["How CANE", "Takes Root."] satisfies TextPair,
    body: "A familiar plant. A different way to see it. This is how our story takes shape.",
  },
  chapters: {
    familiar: {
      title: "Something Familiar",
      body: "A cooling sip. A familiar sweetness. Sugarcane has a place in everyday life.",
      alt: "Hands holding a bundle of freshly cut sugarcane",
    },
    differentView: {
      title: "A Different View",
      body: "We look at that familiar stalk and ask: What else could it become?",
      alt: "A grower examining the cut end of a purple sugarcane stalk",
    },
    findingCane: {
      title: "Finding CANE",
      body: "Try, taste, adjust. Then try again. Ideas become flavours we want to share.",
      alt: "Three sugarcane drinks being poured for a tasting",
    },
    people: {
      title: "The People Behind",
      body: "Behind every pack, there are people. Working together, caring for the details.",
      alt: "Two people filling CANE tea pouches by hand",
    },
    nextChapter: {
      title: "The Story Goes On",
      body: "To bring a little joy to each day, and keep finding what CANE can become.",
      alt: "Two people sharing drinks at a table outdoors",
    },
  },
};

export const storyCopy = {
  en,
  vi: {
    hero: {
      kicker: ["Câu chuyện", "của CANE"],
      heading: ["Bén rễ từ", "điều lành"],
      body: "Một loài cây quen thuộc. Nhiều cách để thưởng thức. Câu chuyện của CANE bắt đầu từ đó.",
    },
    joy: {
      heading: ["Niềm vui", "từ mía"],
      alt: "Người nông dân thu hoạch mía bên cạnh nước mía và các món ngọt của CANE",
      body: "Một ngụm nước mát. Một thìa siro mía. Một món ngọt nho nhỏ. Từ cây mía quen thuộc, CANE tìm thêm nhiều cách để những phút giây thường ngày thêm tươi vui.",
    },
    roots: {
      heading: ["CANE bén rễ", "thế nào?"],
      body: "Một loài cây quen thuộc. Một cách nhìn khác. Câu chuyện của chúng mình dần thành hình như thế.",
    },
    chapters: {
      familiar: {
        title: "Điều quen thuộc",
        body: "Một ngụm mát lành. Vị ngọt thân quen. Cây mía từ lâu đã là một phần của cuộc sống hằng ngày.",
        alt: "Đôi tay cầm bó mía vừa chặt",
      },
      differentView: {
        title: "Một góc nhìn khác",
        body: "Nhìn thân mía quen thuộc, chúng mình tự hỏi liệu có thể làm thêm những gì từ nó.",
        alt: "Người trồng mía xem mặt cắt của một thân mía tím",
      },
      findingCane: {
        title: "Tìm thấy CANE",
        body: "Thử làm, nếm rồi điều chỉnh. Lại thử thêm lần nữa. Những ý tưởng dần thành hương vị mà chúng mình muốn chia sẻ.",
        alt: "Ba ly nước mía đang được rót ra để nếm thử",
      },
      people: {
        title: "Những người phía sau",
        body: "Đằng sau mỗi gói hàng là những con người cùng nhau chăm chút từng chi tiết.",
        alt: "Hai người đang đóng gói trà mía CANE bằng tay",
      },
      nextChapter: {
        title: "Câu chuyện tiếp nối",
        body: "Để mang đến một chút niềm vui mỗi ngày và tiếp tục khám phá những khả năng mới của CANE.",
        alt: "Hai người cùng thưởng thức đồ uống bên chiếc bàn ngoài trời",
      },
    },
  },
} satisfies Record<Locale, typeof en>;
