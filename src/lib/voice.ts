import type { Sense } from "@/lib/types";
import { S2T } from "@/lib/s2t";

export type Voice = "zh" | "hant" | "yue" | "en" | "ko";

export function cjkVoice(voice: Voice) {
  return voice === "zh" || voice === "hant" || voice === "yue";
}

export function s2t(text: string) {
  let out = "";
  for (const char of text) out += S2T[char] ?? char;
  return out;
}

function parsePairs(block: string): [string, string][] {
  return block
    .split("\n")
    .filter((line) => line.trim() && !line.trim().startsWith("#"))
    .map((line) => {
      const tab = line.indexOf("\t");
      if (tab < 0) return ["", ""] as [string, string];
      return [line.slice(0, tab).trim(), line.slice(tab + 1).trim()] as [string, string];
    })
    .filter((pair) => pair[0])
    .sort((a, b) => b[0].length - a[0].length);
}

function apply(text: string, pairs: [string, string][]) {
  let index = 0;
  let out = "";
  while (index < text.length) {
    let hit: [string, string] | null = null;
    for (const pair of pairs) {
      if (text.startsWith(pair[0], index)) {
        hit = pair;
        break;
      }
    }
    if (!hit) {
      out += text[index] ?? "";
      index += 1;
      continue;
    }
    out += hit[1];
    index += hit[0].length;
  }
  return out;
}

const HANT_TW = parsePairs(`
太会了	超會
天呐	天啊
哥们	兄弟
城市牛马	社畜
打工人	社畜
牛马	社畜
家人们	大家
姐妹们	姐妹
一句替代字骂人	用替代字在罵
你可真行	你真的很可以
绷不住了	沒繃住
绷不住	沒繃住
下头	沒感覺
上头了	上頭
电子止痛药	電子止痛藥
我谢谢你啊	謝了喔
好到离谱	好得離譜
关系	關係
头发	頭髮
`);

const YUE = parsePairs(`
一句替代字骂人	用替代字鬧
你可真行	你真係好得
我谢谢你啊	唔該晒喎
什么意思	咩意思
真的假的	真定假
好到离谱	好到離譜
电子止痛药	電子止痛藥
城市牛马	社畜
打工人	社畜
绷不住了	頂唔順
绷不住	頂唔順
不是吧	唔係掛
家人们	大家
姐妹们	姐妹
天呐	天啊
太会了	好勁
没救了	冇得救
笑不活了	笑到畸住
笑到哭	笑到喊
笑喷了	笑到噴
笑死	笑死
活人感	有人味
班味	返工味
下头	冇feel
上头了	上腦
破防了	破防
显眼包	好跳
抽象	抽象
绝了	絕咗
封神	封神
躺平	躺平
摆烂	擺爛
内卷	內捲
摸鱼	蛇王
社恐	社恐
社牛	社牛
早八	早堂
牛马	社畜
下饭视频	下飯片
哈基米	哈基米
偷感很重	偷感好重
太酷了	好型
逆天	逆天
认栽了	認咗
已读不回	已讀不回
下次还敢	下次仲敢
下次一定	下次一定
无语	無語
麻了	麻咗
难评	難評
真香	真香
种草	種草
避雷	避雷
搭子	拍檔
宝	寶
爹味	爹味
普信	自我感覺良好
恋爱脑	戀愛腦
事业脑	事業腦
情绪价值	情緒價值
松弛感	鬆弛感
水灵灵地	水靈靈咁
甜妹	甜妹
海王	海王
淡人	淡人
做题家	做題家
卷王	卷王
工具人	工具人
主理人	主理人
大厂	大廠
海归待业	海歸待業
特种兵式旅游	特種兵式旅行
社交电量	社交電量
精神内耗	精神內耗
网抑云	網抑雲
意大利脑腐	意大利腦腐
一股机器味	一股機器味
注水内容	注水
气人帖	激氣帖
聊天很干	傾得好乾
状态很怪	狀態好怪
故作矜持	裝矜持
故作有分寸	裝有分寸
装不在乎	裝唔在乎
阴暗地羡慕	陰暗咁羨慕
无条件维护的人	無條件護住嗰個
说不清的关系	講唔清嘅關係
吊着好几个	吊住好幾個
地下炮友	地下炮友
办公室尤物风	辦公室尤物風
在练下颌	喺度練下頜
在演人设	喺度演人設
孤狼人设	獨行俠人設
刻意刷酷	刻意扮型
幻想过头	發夢發過頭
吹过头	吹過頭
注定的那段	注定嗰段
发疯那段	發瘋嗰段
脑子被看坏了	個腦睇壞咗
照片骗人	相呃人
没修	冇修
原图	原圖
出片	出片
出圈	出圈
塌房	塌房
实锤	實錘
官宣	官宣
发糖	發糖
吃瓜	食瓜
听劝	聽勸
退退退	退退退
赢麻了	贏麻咗
开香槟	開香檳
开挂了	開掛
拉满	拉滿
拉了	拉咗
寄了	寄咗
裂开	裂開
救命	救命
认真的	認真㗎
说实话	講真
说真的	講真
有一说一	有句講句
不瞒你说	唔瞞你講
小声但认真	細聲但認真
我发誓	我發誓
我不知道	我唔知
我觉得	我覺得
我只是个女孩	我只係個女仔
我老在想的事	我成日諗嘅事
我锁了	我鎖咗
我磕到了	我嗑到
我羡慕	我羨慕
谁懂	邊個明
那咋了	咁又點
那你呢	咁你呢
你人还挺好	你人其實幾好
你急了	你急啦
你在干嘛	你做緊咩
你干嘛	你做咩
你要不要	你要唔要
假设你	假設你
别打断，让他发挥	唔好打断，畀佢發揮
做成了	做成咗
做了	做咗
吃了	食咗
肯定	肯定
当然	當然
行	得
对了	係喎
这个	呢個
那种	嗰種
这种	呢種
那种感觉	嗰種感覺
有一点点	有少少
真的	真係
现在	而家
离开	走
因为	因為
我们	我哋
他们	佢哋
她们	佢哋
一个	一個
没有	冇
不是	唔係
已经	已經
可以	得
感觉	感覺
知道	知
还是	定係
还	仲
什么	咩
怎么	點
你	你
我	我
她	佢
他	佢
了	咗
的	嘅
不	唔
没	冇
很	好
是	係
在	喺
就	就
也	都
和	同
但	但係
这	呢
那	嗰
吗	呀
呢	呢
吧	啦
啊	啊
会	會
要	要
让	畀
给	畀
把	將
被	畀
从	由
对	對
与	同
或	或者
看	睇
说	講
想	想
有	有
来	嚟
着	緊
过	過
`);

const KO = parsePairs(`
一句替代字骂人	돌려 욕
你可真行	너 진짜 대단하다
我谢谢你啊	ㅋㅋ 고마워
什么意思	무슨 말
真的假的	진짜임?
好到离谱	개좋음
电子止痛药	전자 진통제
城市牛马	사축
打工人	사축
牛马	사축
绷不住了	못 참겠음
绷不住	못 참음
不是吧	에이 설마
家人们	얘들아
姐妹们	얘들아
天呐	헐
太会了	개잘함
没救了	망함
笑不活了	ㅋㅋ 못 살겠음
笑到哭	웃다가 움
笑喷了	웃김
笑死	ㅋㅋ
活人感	사람 냄새
班味	회사 냄새
下头	확 식음
上头了	빠짐
破防了	멘탈 나감
显眼包	관종
抽象	엽기
绝了	레전드
封神	레전드
躺平	눕기
摆烂	포기
内卷	무한 경쟁
摸鱼	농땡이
社恐	아싸
社牛	인싸
早八	1교시
下饭视频	밥하면서 보는 영상
哈基米	하키미
偷感很重	몰래 하는 티가 남
太酷了	개멋짐
逆天	미친
认栽了	인정
已读不回	읽씹
下次还敢	다음에도 함
下次一定	다음에는 꼭
无语	할말없음
麻了	멘탈 나감
难评	평가 불가
真香	역시 좋네
种草	사고 싶어짐
避雷	이거 피해
搭子	단짝
宝	자기
爹味	아저씨 냄새
普信	자아도취
恋爱脑	연애뇌
事业脑	일뇌
情绪价值	감정 가치
松弛感	여유감
水灵灵地	물광 나게
甜妹	스위트
海王	바람둥이
淡人	무던한 애
做题家	문제만 푸는 애
卷王	경쟁왕
工具人	도구
主理人	오너
大厂	빅테크
海归待业	유학파 백수
特种兵式旅游	강행군 여행
社交电量	사회성 배터리
精神内耗	뇌내 소모
网抑云	밤샘 감성
意大利脑腐	이탈리안 브레인롯
一股机器味	AI 냄새
注水内容	물타기
气人帖	화나는 글
聊天很干	대화가 마름
状态很怪	상태가 이상함
故作矜持	일부러 참는 척
故作有分寸	선 긋는 척
装不在乎	상관없는 척
阴暗地羡慕	몰래 부러움
无条件维护的人	무조건 실드
说不清的关系	뭔지 모를 사이
吊着好几个	여러 명 붙들기
地下炮友	비밀 썸
办公室尤物风	오피스 여우
在练下颌	턱선 연습 중
在演人设	컨셉 잡는 중
孤狼人设	외톨이 컨셉
刻意刷酷	일부러 쿨한 척
幻想过头	망상 과함
吹过头	과대포장
注定的那段	운명이란 파트
发疯那段	미쳐 날뛴 구간
脑子被看坏了	뇌가 상함
照片骗人	사진발
没修	무보정
原图	원본
出片	사진발 좋음
出圈	대중픽
塌房	이미지 붕괴
实锤	증거 나옴
官宣	공식 발표
发糖	달달 공급
吃瓜	팝콘 각
听劝	말 들음
退退退	물러나라
赢麻了	이김
开香槟	샴페인 터뜨림
开挂了	치트 씀
拉满	풀충전
拉了	망
寄了	망함
裂开	멘탈 붕괴
救命	살려줘
认真的	진담
说实话	사실
说真的	진짜
有一说一	사실만 말하면
不瞒你说	사실 말하면
小声但认真	작게, 근데 진담
我发誓	맹세함
我不知道	모름
我觉得	내 생각엔
我只是个女孩	나 그냥 여자애임
我老在想的事	맨날 생각하는 거
我锁了	비공개임
我磕到了	입덕함
我羡慕	부럽다
谁懂	공감됨
那咋了	그래서 뭐
那你呢	너는?
你人还挺好	넌 의외로 괜찮음
你急了	너 급했지
你在干嘛	뭐 해
你干嘛	뭐 해
你要不要	할래
假设你	너라고 쳐
别打断，让他发挥	끊지 마, 하게 둬
做成了	해냄
做了	함
吃了	먹음
肯定	맞음
当然	당연
行	ㅇㅋ
对了	맞다
这个	이거
那种	그런
这种	이런
那种感觉	그 느낌
有一点点	살짝
真的	진짜
现在	지금
离开	떠남
因为	왜냐하면
我们	우리
他们	걔네
她们	걔네
一个	하나
没有	없어
不是	아니
已经	이미
可以	됨
感觉	느낌
知道	알아
还是	아니면
还	아직
什么	뭐
怎么	어떻게
你	너
我	나
她	걔
他	걔
了	
的	
不	안
没	없
很	진짜
是	임
在	
就	그냥
也	도
和	랑
但	근데
这	이
那	그
吗	
呢	
吧	
啊	
会	
要	
让	
给	
看	봐
说	말해
想	싶어
有	있어
`);

export function renderZh(text: string, voice: Voice) {
  if (voice === "zh" || voice === "en") return text;
  if (voice === "hant") return s2t(apply(text, HANT_TW));
  if (voice === "yue") return s2t(apply(text, YUE));
  const ko = apply(text, KO).replace(/[，、]/g, " ").replace(/\s+/g, " ").trim();
  if (/[\u4e00-\u9fff]/.test(ko)) return "";
  return ko;
}

export function stitchOf(sense: Sense, voice: Voice) {
  if (voice === "zh") return sense.stitchZh;
  if (voice === "en") return sense.stitchEn;
  const voiced = renderZh(sense.stitchZh, voice);
  if (voiced) return voiced;
  return sense.stitchEn;
}

export function glossPair(sense: Pick<Sense, "zh" | "en">, voice: Voice) {
  if (voice === "en") return { lead: sense.en, aside: sense.zh };
  if (voice === "zh") return { lead: sense.zh, aside: sense.en };
  const lead = renderZh(sense.zh, voice);
  return { lead: lead || sense.en, aside: voice === "ko" ? sense.en : sense.zh };
}

export type Say = Record<Voice, string>;

const PLAIN: { norm: string; say: Say }[] = (
  [
    ["girl you slay", "姐妹你这也太会了", "姐妳也太會了吧", "姊妹你真係好勁", "girl, you ate", "언니 너 진짜 잘한다"],
    ["girl u slay", "姐妹你这也太会了", "姐妳也太會了吧", "姊妹你真係好勁", "girl, you ate", "언니 너 진짜 잘한다"],
    ["you slay", "你这也太会了", "你也太會了吧", "你真係好勁", "you ate", "너 진짜 잘한다"],
    ["u slay", "你这也太会了", "你也太會了吧", "你真係好勁", "you ate", "너 진짜 잘한다"],
    ["thank you", "谢谢", "謝謝", "唔該", "thank you", "고마워"],
    ["i love you", "我喜欢你", "我喜歡你", "我鍾意你", "I love you", "나 너 좋아해"],
    ["love you", "喜欢你", "喜歡你", "鍾意你", "love you", "좋아해"],
    ["wait what", "等下，什么", "等一下，什麼", "等等，咩話", "wait, what", "잠깐, 뭐"],
    ["oh my god", "天呐", "天啊", "天啊", "oh my god", "헐"],
  ] as const
).map(([form, zh, hant, yue, en, ko]) => ({
  norm: form,
  say: { zh, hant, yue, en, ko },
}));

const WORD: Record<string, Say> = {};

function addWord(form: string, zh: string, hant: string, yue: string, en: string, ko: string) {
  WORD[form] = { zh, hant, yue, en, ko };
}

const WORDS: [string, string, string, string, string, string][] = [
  ["girl", "姐妹", "姐", "姊妹", "girl", "언니"],
  ["girlie", "姐妹", "姐", "姊妹", "girlie", "언니"],
  ["slay", "太会了", "超會", "好勁", "ate", "개잘함"],
  ["slayed", "太会了", "超會", "好勁", "ate", "개잘함"],
  ["slaying", "太会了", "超會", "好勁", "ate", "개잘함"],
  ["queen", "女王", "女神", "女神", "queen", "퀸"],
  ["king", "太强了", "太強了", "好勁", "king", "킹"],
  ["bestie", "最好的朋友", "閨蜜", "死黨", "bestie", "베프"],
  ["period", "就是这样", "就是這樣", "就係咁", "period", "그게 맞음"],
  ["periodt", "就是这样", "就是這樣", "就係咁", "period", "그게 맞음"],
  ["cute", "可爱", "可愛", "得意", "cute", "귀여움"],
  ["pretty", "好看", "好看", "靚", "pretty", "예쁨"],
  ["beautiful", "好看", "好看", "靚", "beautiful", "예뻐"],
  ["hot", "很辣", "很辣", "好辣", "hot", "핫함"],
  ["cool", "好酷", "好酷", "好型", "cool", "멋짐"],
  ["love", "爱", "愛", "鍾意", "love", "좋아함"],
  ["like", "像", "像", "好似", "like", "같이"],
  ["hate", "讨厌", "討厭", "唔鍾意", "hate", "싫음"],
  ["want", "想要", "想要", "想要", "want", "원함"],
  ["need", "需要", "需要", "要", "need", "필요함"],
  ["know", "知道", "知道", "知", "know", "알아"],
  ["think", "觉得", "覺得", "覺得", "think", "생각해"],
  ["look", "看", "看", "睇", "look", "봐"],
  ["see", "看见", "看見", "見到", "see", "봐"],
  ["wait", "等下", "等一下", "等等", "wait", "잠깐"],
  ["stop", "停下", "停下", "停", "stop", "멈춰"],
  ["go", "去", "去", "去", "go", "가"],
  ["come", "来", "來", "嚟", "come", "와"],
  ["help", "帮帮我", "幫我", "幫我", "help", "도와줘"],
  ["please", "拜托", "拜託", "唔該", "please", "제발"],
  ["sorry", "对不起", "對不起", "對唔住", "sorry", "미안"],
  ["thanks", "谢谢", "謝謝", "唔該", "thanks", "고마워"],
  ["thank", "谢谢", "謝謝", "唔該", "thank", "고마워"],
  ["hey", "嘿", "嘿", "喂", "hey", "야"],
  ["hi", "嗨", "嗨", "嗨", "hi", "하이"],
  ["hello", "你好", "你好", "你好", "hello", "안녕"],
  ["bye", "拜拜", "掰掰", "拜拜", "bye", "빠이"],
  ["bro", "兄弟", "兄弟", "兄弟", "bro", "브로"],
  ["dude", "哥们", "兄弟", "伙計", "dude", "야"],
  ["sis", "姐", "姐", "家姐", "sis", "언니"],
  ["friend", "朋友", "朋友", "朋友", "friend", "친구"],
  ["today", "今天", "今天", "今日", "today", "오늘"],
  ["tonight", "今晚", "今晚", "今晚", "tonight", "오늘 밤"],
  ["now", "现在", "現在", "而家", "now", "지금"],
  ["good", "好", "好", "好", "good", "좋음"],
  ["bad", "差", "差", "差", "bad", "별로"],
  ["yes", "对", "對", "係", "yes", "응"],
  ["no", "不", "不", "唔係", "no", "아니"],
  ["boy", "兄弟", "男生", "仔", "boy", "남자애"],
  ["baby", "宝", "寶", "寶貝", "baby", "자기"],
  ["babe", "宝", "寶", "寶貝", "babe", "자기"],
  ["literally", "真的", "真的", "真係", "literally", "진짜"],
  ["actually", "其实", "其實", "其實", "actually", "사실"],
  ["haha", "哈哈", "哈哈", "哈哈哈", "haha", "ㅋㅋ"],
  ["hahaha", "哈哈", "哈哈", "哈哈哈", "hahaha", "ㅋㅋㅋ"],
  ["lol", "笑死", "笑死", "笑死", "lol", "ㅋㅋ"],
  ["lmao", "笑死", "笑死", "笑死", "lmao", "ㅋㅋ"],
  ["omg", "天呐", "天啊", "天啊", "omg", "헐"],
  ["u", "你", "你", "你", "you", "너"],
  ["ur", "你的", "你的", "你嘅", "your", "너"],
  ["i", "我", "我", "我", "I", "나"],
  ["im", "我", "我", "我", "I'm", "나"],
  ["you", "你", "你", "你", "you", "너"],
  ["youre", "你", "你", "你", "you're", "너"],
  ["he", "他", "他", "佢", "he", "걔"],
  ["she", "她", "她", "佢", "she", "걔"],
  ["we", "我们", "我們", "我哋", "we", "우리"],
  ["they", "他们", "他們", "佢哋", "they", "걔네"],
  ["me", "我", "我", "我", "me", "나"],
  ["my", "我的", "我的", "我嘅", "my", "내"],
  ["your", "你的", "你的", "你嘅", "your", "너"],
  ["his", "他的", "他的", "佢嘅", "his", "걔"],
  ["her", "她的", "她的", "佢嘅", "her", "걔"],
  ["it", "", "", "", "it", ""],
  ["its", "", "", "", "it's", ""],
  ["a", "", "", "", "a", ""],
  ["an", "", "", "", "an", ""],
  ["the", "", "", "", "the", ""],
  ["is", "", "", "", "is", ""],
  ["am", "", "", "", "am", ""],
  ["are", "", "", "", "are", ""],
  ["was", "", "", "", "was", ""],
  ["were", "", "", "", "were", ""],
  ["be", "", "", "", "be", ""],
  ["been", "", "", "", "been", ""],
  ["to", "", "", "", "to", ""],
  ["of", "", "", "", "of", ""],
  ["and", "，", "，", "，", "and", "그리고"],
  ["but", "但", "但", "但係", "but", "근데"],
  ["so", "所以", "所以", "所以", "so", "그래서"],
  ["that", "", "", "", "that", ""],
  ["this", "这", "這", "呢", "this", "이거"],
  ["just", "就", "就", "就", "just", "그냥"],
  ["really", "真的", "真的", "真係", "really", "진짜"],
  ["very", "很", "很", "好", "very", "진짜"],
  ["not", "不", "不", "唔", "not", "안"],
  ["dont", "别", "別", "唔好", "don't", "하지 마"],
  ["cant", "不能", "不能", "唔得", "can't", "못"],
  ["with", "跟", "跟", "同", "with", "랑"],
  ["for", "", "", "", "for", ""],
  ["on", "", "", "", "on", ""],
  ["in", "", "", "", "in", ""],
  ["at", "", "", "", "at", ""],
  ["what", "什么", "什麼", "咩", "what", "뭐"],
  ["who", "谁", "誰", "邊個", "who", "누구"],
  ["how", "怎么", "怎麼", "點", "how", "어떻게"],
  ["why", "为什么", "為什麼", "點解", "why", "왜"],
  ["still", "还", "還", "仲", "still", "아직"],
  ["already", "已经", "已經", "已經", "already", "이미"],
  ["too", "太", "太", "太", "too", "너무"],
  ["also", "也", "也", "都", "also", "도"],
  ["then", "然后", "然後", "然後", "then", "그리고"],
  ["because", "因为", "因為", "因為", "because", "왜냐하면"],
  ["bc", "因为", "因為", "因為", "because", "왜냐하면"],
  ["cuz", "因为", "因為", "因為", "because", "왜냐하면"],
  ["if", "如果", "如果", "如果", "if", "만약"],
  ["or", "或", "或", "或者", "or", "아니면"],
  ["yeah", "对", "對", "係", "yeah", "응"],
  ["yea", "对", "對", "係", "yeah", "응"],
  ["ya", "对", "對", "係", "yeah", "응"],
  ["ok", "行", "好", "得", "ok", "ㅇㅋ"],
  ["okay", "行", "好", "得", "okay", "ㅇㅋ"],
  ["tho", "不过", "不過", "不過", "though", "근데"],
  ["though", "不过", "不過", "不過", "though", "근데"],
  ["gonna", "要", "要", "會", "gonna", "할 듯"],
  ["wanna", "想", "想", "想", "wanna", "하고 싶음"],
  ["hes", "他", "他", "佢", "he's", "걔"],
  ["shes", "她", "她", "佢", "she's", "걔"],
  ["theyre", "他们", "他們", "佢哋", "they're", "걔네"],
  ["one", "一个", "一個", "一個", "one", "하나"],
  ["sound", "听起来", "聽起來", "聽落", "sound", "들려"],
  ["sounds", "听起来", "聽起來", "聽落", "sounds", "들려"],
];

for (const row of WORDS) addWord(row[0], row[1], row[2], row[3], row[4], row[5]);

PLAIN.sort((a, b) => b.norm.length - a.norm.length);

export function matchPlain(hay: string, index: number) {
  for (const phrase of PLAIN) {
    if (!hay.startsWith(phrase.norm, index)) continue;
    const end = index + phrase.norm.length;
    const next = end >= hay.length ? "" : hay[end]!;
    if (next && /[a-z0-9']/i.test(next)) continue;
    return phrase;
  }
  return null;
}

export function speakLatin(token: string, voice: Voice) {
  const say = WORD[token];
  if (!say) return null;
  return say[voice];
}

const HAN_FN: [string, string][] = (
  [
    ["不是", "isn't"],
    ["也太", "way too"],
    ["真的", "really"],
    ["已经", "already"],
    ["这个", "this"],
    ["那个", "that"],
    ["什么", "what"],
    ["怎么", "how"],
    ["为什么", "why"],
    ["但是", "but"],
    ["因为", "because"],
    ["所以", "so"],
    ["我们", "we"],
    ["他们", "they"],
    ["她们", "they"],
    ["一个", "a"],
    ["还在", "still"],
    ["你", "you"],
    ["我", "I"],
    ["他", "he"],
    ["她", "she"],
    ["的", ""],
    ["了", ""],
    ["吗", "?"],
    ["呢", ""],
    ["啊", ""],
    ["吧", ""],
    ["也", "also"],
    ["太", "too"],
    ["还", "still"],
    ["在", ""],
    ["不", "not"],
    ["没", "didn't"],
    ["很", "very"],
    ["就", "just"],
    ["这", "this"],
    ["那", "that"],
    ["是", "is"],
    ["有", ""],
    ["和", "and"],
    ["但", "but"],
    ["都", ""],
    ["又", "again"],
    ["好", "so"],
    ["再", "again"],
    ["被", ""],
    ["把", ""],
    ["给", ""],
    ["让", "let"],
    ["去", ""],
    ["来", ""],
    ["说", ""],
    ["看", ""],
    ["想", "want"],
    ["要", "gonna"],
    ["会", ""],
    ["能", "can"],
    ["可以", "can"],
    ["自己", ""],
    ["个", ""],
    ["得", ""],
    ["着", ""],
    ["过", ""],
    ["与", "and"],
    ["或", "or"],
  ] as [string, string][]
).sort((a, b) => b[0].length - a[0].length);

export function walkHan(run: string, voice: Voice) {
  const parts: string[] = [];
  const gaps: string[] = [];
  if (voice === "hant" || voice === "yue") {
    const said = renderZh(run, voice);
    if (said) parts.push(said);
    return { parts, gaps };
  }
  if (voice === "ko") {
    let index = 0;
    let pending = "";
    const flushPending = () => {
      if (!pending) return;
      const said = renderZh(pending, "ko");
      if (said) parts.push(said);
      else {
        gaps.push(pending);
        parts.push(pending);
      }
      pending = "";
    };
    while (index < run.length) {
      const hit = KO.find((pair) => run.startsWith(pair[0], index));
      if (hit && hit[0]) {
        flushPending();
        if (hit[1]) parts.push(hit[1]);
        index += hit[0].length;
        continue;
      }
      pending += run[index] ?? "";
      index += 1;
    }
    flushPending();
    return { parts, gaps };
  }
  if (voice === "zh") {
    let index = 0;
    while (index < run.length) {
      const hit = HAN_FN.find(([word]) => run.startsWith(word, index));
      if (hit) {
        if (hit[0]) parts.push(hit[0]);
        index += hit[0].length;
        continue;
      }
      const char = run[index]!;
      gaps.push(char);
      parts.push(char);
      index += 1;
    }
    return { parts, gaps };
  }
  let index = 0;
  while (index < run.length) {
    const hit = HAN_FN.find(([word]) => run.startsWith(word, index));
    if (hit) {
      if (hit[1]) parts.push(hit[1]);
      index += hit[0].length;
      continue;
    }
    const char = run[index]!;
    gaps.push(char);
    parts.push(char);
    index += 1;
  }
  return { parts, gaps };
}
