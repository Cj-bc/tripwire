// 場面の名前と長さ（秒）。scenes.js と audio.py の両方がこれを読む（中身は JSON として読める形にしておく）。
const TIMELINE = [
  ["build", 4], ["bug1", 4.2], ["bug2", 3.6], ["clear", 3.4], ["release", 4], ["sleep", 4.6],
  ["night", 6], ["prank1", 8], ["play", 1.8], ["fall1", 3.2], ["shock1", 1.8],
  ["report", 3.8], ["norepro", 4], ["code", 4.6], ["patch1", 3], ["relief", 2],
  ["prank2", 3.6], ["fall2", 1.8], ["tired1", 1.6], ["patch2", 1.8],
  ["prank3", 2.4], ["fall3", 1.4], ["tired2", 1.2], ["patch3", 1.4],
  ["prank4", 1.6], ["fall4", 1], ["tired3", 1], ["patch4", 1],
  ["slump", 6], ["set", 6.4], ["trip", 10], ["fall5", 2.2], ["shock2", 1.3],
  ["calm", 3], ["inspect", 9.6], ["aha", 2], ["plug", 5], ["bonk", 3], ["leave", 6],
  ["goal", 3.8], ["sleep2", 4.4], ["end", 6]
];
