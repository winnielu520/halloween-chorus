// ============================================================
//  这里是唯一需要改的文件（名字 / 表扬的话 / 日期 / 录音）
//  改完保存，刷新页面即可。文字只在最后的舞台上才会出现。
// ============================================================
export const CONFIG = {
  // 舞台上第一句（集体的话）：舞跳完、个人评语出来之前
  groupLine: '你们是最棒的合唱团',

  // 歌名 / 纪念卡标题
  songTitle: 'Happy Halloween 合唱',

  // 纪念卡上的日期
  date: '2026-12-06',

  // 五位小朋友：name 名字，line 表扬的话（顺序 = 走路时加入的顺序，第 1 位是一开始就在走的小朋友）
  // look 是她的纸偶造型，可以不改：
  //   hair  发型: 'pigtails' 双马尾 | 'bob' 短发 | 'long' 长发 | 'ponytail' 侧马尾 | 'buns' 双丸子
  //   accent 装扮: 'witch' 女巫帽 | 'pumpkin' 南瓜帽 | 'bat' 蝙蝠翅膀 | 'ghost' 小幽灵帽 | 'cat' 猫耳朵
  kids: [
    { name: '刘简意', line: '唱得又响又清楚，超级棒',     look: { dress: '#e8789c', hair: 'pigtails', hairColor: '#5a3220', accent: 'witch' } },
    { name: '邓语柠', line: '最会给大家出主意、排队形',   look: { dress: '#ef8f3c', hair: 'bob',      hairColor: '#2e2230', accent: 'pumpkin' } },
    { name: '邱映绮', line: '超级可爱萌，练起来很认真',   look: { dress: '#46a6a2', hair: 'long',     hairColor: '#7a4524', accent: 'bat' } },
    { name: '易璟晗', line: '有点腼腆，动作却一学就会',   look: { dress: '#9a80d6', hair: 'ponytail', hairColor: '#3a2618', accent: 'ghost' } },
    { name: '吴悠',   line: '笑起来特别可爱，练起来很认真', look: { dress: '#f1c64a', hair: 'buns',     hairColor: '#2a1c16', accent: 'cat' } },
  ],

  // 合唱录音：舞台上五人站好后播放整段（已剪好的 31–43 秒，约 12 秒）
  // 留空 '' = 不放音乐
  finaleAudio: 'audio/happy-halloween-31-43.mp3',
  // 录音时长（秒）；页面也会读 Audio.duration，这个是兜底
  audioDuration: 12.04,
  // 左右摆动的节拍（BPM）；按这段录音估的约 107–108
  danceBpm: 108,
};
