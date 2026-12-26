// The voice says letters by name ("when a is negative", MR, the IS curve) and leaves ordinary words alone.
import fs from "fs";
const page = fs.readFileSync(new URL("../../app/whiteboard.html", import.meta.url), "utf8");
const a = page.indexOf("function voiceLetters(t){"), b = page.indexOf("/* ===== THE TUTOR: Emma", a);
const { voiceLetters, voiceWord } = new Function(page.slice(a, b) + "\nreturn {voiceLetters, voiceWord};")();
const change = {
  "When a is bigger, the curve is narrow.": "When A. is bigger, the curve is narrow.",
  "So a positive a smiles, and a negative a frowns.": "So a positive A. smiles, and a negative A. frowns.",
  "The letters a, b and c are numbers, and a can't be zero.": "The letters A., b and c are numbers, and A. can't be zero.",
  "It is b squared minus four a c, all over two a.": "It is b squared minus four A. c, all over two A.",
  "The sign of a tells you.": "The sign of A. tells you.", "Work out a plus b.": "Work out A. plus b.", "a squared plus b squared": "A. squared plus b squared",
  "Here a = 3 and a > 0.": "Here A. = 3 and A. > 0.", "What if a must be positive?": "What if A. must be positive?", "What is a?": "What is A.?",
  "Go from point A to point B.": "Go from point A. to point B.", "Vitamin A is good for you.": "Vitamin A. is good for you.", "A is north of B.": "A. is north of B.",
  "The IS curve slopes down.": "The I.S. curve slopes down.", "The IS-LM-PC model": "The I.S.-LM-PC model", "IS shifts right, and LM stays put.": "I.S. shifts right, and LM stays put.",
  "MR equals MC here.": "M.R. equals MC here.", "The AS curve meets the AD curve.": "The A.S. curve meets the A.D. curve.",
};
const same = ["A curve like this is a parabola.", "It's a trap, and a big one.", "The answer is a... nine.", "It rises by one point a year.", "Take a minus sign out.", "That's a plus for firms.",
  "This is a means to an end.", "Run a t test on it.", "You need a squared term.", "It's a must for the exam.", "Grab a can of cola.", "It's a to-do list.", "A plant cell has a cell wall.",
  "What IS happening here?", "THIS IS A TEST", "Read A Tale of Two Cities.", "The US economy grew.", "As the rate rises, output falls.", "He gave Mr Smith a pen.", "Is it a curve?", "a never-ending story", "That gives an ad for a car."];
let bad = 0; const eq = (x, y) => { if (x !== y) { bad++; console.log("FAIL\n  got  " + x + "\n  want " + y); } };
for (const [x, y] of Object.entries(change)) eq(voiceLetters(x), y);
for (const x of same) eq(voiceLetters(x), x);
eq(voiceWord("M.R."), "MR"); eq(voiceWord("I.S.-LM"), "IS-LM"); eq(voiceWord("A."), "A"); eq(voiceWord("end."), "end.");
console.log(bad ? bad + " failed" : "voice letters: all passed"); process.exit(bad ? 1 : 0);
