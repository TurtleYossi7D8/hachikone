// ハチコネ テスト用データ（デモ）
// 人物・研究室名などはすべて架空のものです。
window.HACHIKONE_SEED = {
  me: { name: "ゲスト", school: "東京工科大学", dept: "CS学部", grade: "1年" },
  recruitments: [
    {
      id: "r1",
      title: "カラオケしたい人！",
      category: "遊び",
      description:
        "テスト期間が終わったので、みんなでカラオケに行きたいです！学校はバラバラでOK。歌うのが得意じゃなくても、聞く専でも大歓迎です。\nフリータイムで3〜4時間くらいを予定しています。終わったらごはんも行けたら嬉しいです。",
      roles: [{ name: "遊びたい人", capacity: 4, filled: 2, note: "歌う人も聞く専も歓迎" }],
      place: { type: "offline", name: "八王子駅周辺" },
      deadline: "2026-12-12T23:59",
      target: "八王子の学生（学校・学年不問）",
      organizer: { name: "はるか", school: "拓殖大学", dept: "", grade: "2年" },
      createdAt: "2026-12-07T20:10",
    },
    {
      id: "r2",
      title: "インディーゲームを共同開発しませんか",
      category: "共同制作",
      description:
        "Unityで2Dアクションゲームを作っています。春休み中にSteamで体験版を公開するのが目標です。週1回Zoomで進捗を共有します。経験は問いません、一緒に作りたい人を歓迎します！",
      roles: [
        { name: "イラストレーター", capacity: 1, filled: 0, note: "キャラクターと背景のドット絵（未経験OK）" },
        { name: "作曲できる人", capacity: 1, filled: 0, note: "BGMを3〜5曲。効果音も作れると嬉しいです" },
      ],
      place: { type: "online", tool: "Zoom", note: "URLは参加確定後に共有" },
      deadline: "2026-12-20T23:59",
      target: "八王子の学生（学校・学年不問）",
      organizer: { name: "ゆう", school: "東京工科大学", dept: "CS学部", grade: "1年" },
      createdAt: "2026-12-08T09:30",
    },
    {
      id: "r3",
      title: "睡眠と集中力に関する研究の被験者募集",
      category: "研究協力",
      description:
        "睡眠時間と翌日の集中力の関係を調べる実験です。1回約60分、パソコンで簡単な集中力テストとアンケートに答えていただきます。\n謝礼として図書カード1,000円分をお渡しします。日程は応募後に個別に調整します。",
      roles: [
        { name: "毎日ゲームをする人", capacity: 5, filled: 1, note: "1日1時間以上ゲームをする人" },
        { name: "被験者（どなたでも）", capacity: 10, filled: 3, note: "" },
      ],
      place: { type: "offline", name: "学内 実験室" },
      deadline: "2026-12-25T18:00",
      target: "18歳以上の八王子の学生",
      organizer: { name: "さとう", school: "東京工科大学", dept: "メディア学部", grade: "修士1年", lab: "認知心理研究室" },
      createdAt: "2026-12-06T14:00",
    },
    {
      id: "r4",
      title: "哲学カフェ「好きってなんだろう」",
      category: "勉強会",
      description:
        "答えのない問いについて、ゆるく対話する会です。哲学の知識はいりません。飲み物を片手に、思ったことを話してみませんか？\n会議室を借りて、6〜8人くらいで2時間ほど話します。",
      roles: [{ name: "参加したい人", capacity: 8, filled: 3, note: "初参加・聞くだけもOK" }],
      place: { type: "offline", name: "八王子駅近くの貸し会議室" },
      deadline: "2026-12-18T21:00",
      target: "八王子の学生（学校・学年不問）",
      organizer: { name: "そら", school: "中央大学", dept: "文学部", grade: "3年" },
      createdAt: "2026-12-05T18:45",
    },
    {
      id: "r5",
      title: "学園祭で上映するショートフィルムを撮りたい",
      category: "共同制作",
      description:
        "10分くらいのショートフィルムを撮影して、来年の学園祭で上映したいです。脚本はできています。撮影は1月の土日に3回ほどを予定。",
      roles: [
        { name: "撮影できる人", capacity: 2, filled: 1, note: "スマホでもOK" },
        { name: "役者", capacity: 3, filled: 0, note: "演技未経験でも大丈夫です" },
        { name: "編集できる人", capacity: 1, filled: 0, note: "Premiere / DaVinci など" },
      ],
      place: { type: "offline", name: "八王子駅周辺・高尾山" },
      deadline: "2027-01-10T23:59",
      target: "八王子の学生（学校・学年不問）",
      organizer: { name: "みお", school: "多摩美術大学", dept: "", grade: "2年" },
      createdAt: "2026-12-04T11:20",
    },
    {
      id: "r6",
      title: "基本情報技術者試験 もくもく勉強会",
      category: "勉強会",
      description:
        "Discordで画面をつないで、各自もくもく勉強する会です。週2回、21時〜23時。分からないところは教え合いましょう！",
      roles: [{ name: "一緒に勉強する人", capacity: 6, filled: 2, note: "" }],
      place: { type: "online", tool: "Discord", note: "招待リンクは参加確定後に共有" },
      deadline: "2026-12-15T23:59",
      target: "資格の勉強をしている八王子の学生",
      organizer: { name: "けんと", school: "日本工学院八王子専門学校", dept: "", grade: "1年" },
      createdAt: "2026-12-08T07:50",
    },
    {
      id: "r7",
      title: "高尾山で初日の出を見よう",
      category: "遊び",
      description:
        "元日の早朝に高尾山に登って初日の出を見に行きます。高尾山口駅に朝5時集合予定。防寒対策はしっかりお願いします！",
      roles: [{ name: "一緒に登る人", capacity: 5, filled: 1, note: "" }],
      place: { type: "offline", name: "高尾山口駅" },
      deadline: "2026-12-28T23:59",
      target: "八王子の学生（学校・学年不問）",
      organizer: { name: "りく", school: "創価大学", dept: "経済学部", grade: "1年" },
      createdAt: "2026-12-03T22:00",
    },
    {
      id: "r8",
      title: "八王子の学生の通学に関するアンケート",
      category: "研究協力",
      description:
        "卒業研究で、八王子の学生の通学手段と通学時間について調べています。Googleフォームで5分ほどのアンケートです。ご協力お願いします！",
      roles: [{ name: "回答してくれる人", capacity: 30, filled: 12, note: "所要時間 約5分" }],
      place: { type: "online", tool: "Googleフォーム", note: "フォームのURLは応募後に共有" },
      deadline: "2027-01-15T23:59",
      target: "八王子に通学している学生",
      organizer: { name: "なな", school: "東京都立大学", dept: "都市環境学部", grade: "4年" },
      createdAt: "2026-12-02T16:30",
    },
    {
      id: "r9",
      title: "卒業制作展の受付スタッフ",
      category: "その他",
      description:
        "2月の卒業制作展で、受付と案内をお手伝いしてくれる人を探しています。1日3時間程度。お礼にお菓子と展示図録をお渡しします。",
      roles: [{ name: "受付・案内", capacity: 2, filled: 0, note: "" }],
      place: { type: "offline", name: "学内 ギャラリー" },
      deadline: "2027-01-20T23:59",
      target: "八王子の学生（学校・学年不問）",
      organizer: { name: "ちひろ", school: "東京造形大学", dept: "", grade: "4年" },
      createdAt: "2026-12-01T10:00",
    },
  ],
};
