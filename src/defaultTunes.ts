import config, { Instrument } from "./config";
import { clone } from "./utils";
import { AllVolumeHack, normalizePattern, Pattern, compressedPatternValidator } from "./state/pattern";
import { normalizeTune, Tune } from "./state/tune";
import * as z from "zod";
import { PatternReference } from "./state/song";

function stretch(from: number, to: number, pattern: string): string {
	return pattern.split("").concat([ "" ]).join(repeat((to/from)-1, " "));
}

function repeat(n: number, pattern: string): string {
	let ret = "";
	for(let i=0; i<n; i++)
		ret += pattern;
	return ret;
}

function crescendo(length: number, start: number = 0): AllVolumeHack {
	const r: AllVolumeHack = { };
	const a = .05;
	const b = (1-a)/(length-1);
	for(let i=0; i<length; i++)
		r[start+i] = a+b*i;
	return r;
}

function decrescendo(length: number): AllVolumeHack {
	const r: AllVolumeHack = { };
	const b = 0.95/(length-1);
	for(let i=0; i<length; i++)
		r[i] = 1-b*i;
	return r;
}

const sheetUrl = "https://github.com/rhythms-of-resistance/sheetbook/blob/master/generated/single/";

type RawTune = Partial<Omit<Tune, 'patterns'>> & {
	patterns: Record<string, z.input<typeof compressedPatternValidator>>;
	time?: number;
};

const rawTunes: {[tuneName: string]: RawTune} = {
	'Coupe-Decale': {
		displayName: "Coupé-Décalé",
		categories: [ "medium", "uncommon" ],
		sheet: sheetUrl + "coupe-decale.pdf",
		descriptionFilename: "coupe-decale",
		patterns: {
			Tune: {
				loop: true,
				ls: "X       X X     X       X X     X       X X     X       XXXX    ",
				ms: "   X  X     X  X   X  X     X  X   X  X     X  X   X  X     XXXX",
				hs: "@ms",
				re: "X..X..XX..X.X...X..X..XX..X.X...X..X..XX..X.X...X..X..XX..X.X...",
				sn: "@re",
				ta: "X  X      f X   X  X            X  X      f X   X  X    XXXX    ",
				ag: "o  a            o  a  a o o a  ao  a            o  a  a o o a  a",
				sh: "X..X..X...X.X.X.X..X..X.........X..X..X...X.X.X.X..X..X.XXXXXXXX"
			},
			"Break 1": {
				ls: "X   X   X   X   X   X   X                 X",
				ms: "@ls",
				hs: "@ls",
				re: "X   X   X   X   X   X   X     f     X     X",
				sn: "@ls",
				ta: "@ls",
				ag: "a   a   a   a   a   a   a                  ",
				sh: "@ls",
				time: 12
			},
			"Break 2": {
				ls: "                                          X                                               X                                               X     X   X   X   X   X   X   X                 X",
				ms: "@ls",
				hs: "@ls",
				re: "X        X                          X           X        X                          X           X        X                          X           X   X   X   X   X   X   X     f     X     X",
				sn: "@re",
				ta: "@re",
				ag: "a        a                          a           a        a                          a           a        a                          a           a   a   a   a   a   a   a                  ",
				sh: "@re",
				time: 12
			},
			"Intro": {
				ls: "                                                                                                                                                                                                                                                        XXXX    ",
				ms: "                                                                                                                                                                                                                                                            XXXX",
				re: "r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   r  r  rr  r r   ",
				sn: "@re",
				ta: "                                                                                                                                X  X      f X   X  X            X  X      f X   X  X            X  X      f X   X  X            X  X      f X   X  X            ",
				ag: "                                                                o  a            o  a  a o o a  ao  a            o  a  a o o a  ao  a            o  a  a o o a  ao  a            o  a  a o o a  ao  a            o  a  a o o a  ao  a            o  a  a o o a  a",
				sh: "                                                                                                                                                                                                X..X..X...X.X.X.X..X..X.........X..X..X...X.X.X.X..X..X.XXXXXXXX"
			},
			"Tune (6/8)": {
				loop: true,
				ls: "X     XX    X     XX",
				ms: "  X XX   X X  X XX   X X",
				hs: "@ms",
				re: "X.X.XX.X.X..X.X.XX.X.X..",
				sn: "@re",
				ta: "X X X  f X  f X X    X X",
				ag: "o a aaoo a ao a aaoo a a",
				sh: "X..X..X..X..X..X..X..X..",
				time: 3
			},
			"Intro (6/8)": {
				ls: "                                    XXX XXX XXX",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "o a aaoo a ao a aaoo a ao a aaoo a a           ",
				sh: "@ls",
				time: 3
			},
			"Crest Break (6/8)": {
				ls: "    XX    XX          XX    XX    XX          XX            XXX XXX XXX",
				ms: "@ls",
				hs: "@ls",
				re: "XXXX  XXXX  XXXXXXXXXX  XXXX  XXXX  XXXXXXXXXX  X X XX X X X           ",
				sn: "@ls",
				ta: "@ls",
				ag: "    aa    oo          aa    oo    aa          oo            aaa ooo ooa",
				sh: "@ls",
				time: 3
			}
		},
		exampleSong: [ "Intro", "Tune", "Break 1", "Tune", "Break 2", "Intro (6/8)", "Tune (6/8)", "Crest Break (6/8)", "Tune (6/8)", "Break 2", "Tune", "Break 1" ]
	},
	'Crazy Monkey': {
		categories: [ "uncommon", "tricky" ],
		sheet: sheetUrl + "crazy-monkey.pdf",
		descriptionFilename: "crazy-monkey",
		patterns: {
			Tune: {
				loop: true,
				time: 12,
				ls: 'X                       X                       X                       X     X  X              ',
				ms: '                  X                       X                       X     X     X  X        X     ',
				hs: '         X  X  X  X  X           X  X  X  X  X           X  X  X  X  X  X     X  X              ',
				re: 'f        h  X     X  X  f        h  X     X  X  f        h  X     X  X  X     X  X              ',
				sn: '.  .  .  .  X  .  X  X  .  .  .  .  X  .  X  X  .  .  .  .  X  .  X  X  X  .  X  X  .  .        ',
				ta: '      X  X        X        X     X        X           X  X        X        X     X              ',
				ag: 'o     a  a  a     o  o     a     a  a     o  o  o     a  a  a     o  o      a   a   a   a   a   ',
				sh: 'X  .  X  .  X  .  X  .  X  .  X  .  X  .  X  .  X  .  X  .  X  .  X  .  X     X  X              '
			},
			"Break 1": {
				ls: '        X XX            X XX          X X     X X   X   X XX    ',
				ms: '        X XX            X XX          X X     X X   X   X XX  X ',
				hs: '@ls',
				re: '@ls',
				sn: '@ls',
				ta: '@ls',
				ag: 'o aaa oo      o o aaa oo      o o aaa   o aaa   o aao aao       ',
				sh: '@ls'
			},
			"Break 2": {
				ls: '        X XX            X XX        X XX    X XX        X XX    ',
				ms: '        X XX            X XX        X XX    X XX        X XX  X ',
				hs: '@ls',
				re: '@ls',
				sn: '....X.XXX.XX........X.XXX.XX........X.XX....X.XX....X.XXX.XX    ',
				ta: '@ls',
				ag: '@ls',
				sh: '@ls'
			},
			"Break 3": {
				ls: 'X XX    X XX    X XXX XXX XX    ',
				ms: 'X XX    X XX    X XXX XXX XX  X ',
				hs: '@ls',
				re: '      X       X X XXX XXX XX    ',
				sn: '@re',
				ta: '@re',
				ag: '      X       X o aoo aoo oo  a ',
				sh: '@re'
			},
			"Bongo Break 1": {
				loop: true,
				ls: 'X   X   X   X   X   X   X XX    ',
				ms: '@ls',
				hs: '@ls',
				re: '   X  X  X X  X    X  X       X ',
				sn: '@re',
				ta: '@re',
				ag: 'o  ao a oa ao a o  ao a o oo  a ',
				sh: '@re'
			},
			"Bongo Break 2": {
				loop: true,
				ls: 'X   X   X   X   X   X   X XX  X ',
				ms: '@ls',
				hs: '@ls',
				re: 'X XX XX X XX XX X XX XX       X ',
				ta: '@re',
				ag: 'o  ao a oa ao a o  ao a o oo  a ',
				sh: '@re'
			},
			"Monkey Break": {
				ot: '(  (  ( )  )  ) '
			}
		},
		exampleSong: [ "Tune", "Tune", "Break 1", "Tune", "Tune", "Break 2", "Tune", "Tune", "Break 3", "Tune", "Tune", "Bongo Break 1", "Bongo Break 1", "Bongo Break 2", "Bongo Break 2", "Monkey Break", "Tune", "Tune"]
	},
	'Karla Shnikov': {
		categories: [ "common", "onesurdo", "easy" ],
		sheet: sheetUrl + "karla-shnikov.pdf",
		descriptionFilename: "karla-shnikov",
		video: "https://tube.rhythms-of-resistance.org/videos/embed/cc4d0222-3713-4943-bba1-cc733cb84ccc",
		patterns: {
			Tune: {
				loop: true,
				ls: 'X   0 XX    0   X   0 XX    0   X   0 XX    0   X   0 XX X XX X ',
				ms: '@ls',
				hs: '@ls',
				re: 'X  XX  X X XX X X  XX  X X XX X X  XX  X X XX X X  XX  X X XX X ',
				sn: '....X.......X.......X.......X.......X.......X.......X.......X...',
				ta: '    X       X       X  X X XX       X       X       X  X X XX   ',
				ag: 'o  oa o o  oa o o  oa o o  oa o o  oa o o  oa o o  oa o o  oa o ',
				sh: '................................................................'
			},
			'Break 2': {
				ls: 'XXXXXXXXXXXXXXXXX   X   X   X   X X    X X      X X    X X      ',
				ms: '@ls',
				hs: '@ls',
				re: 'XXXXXXXXXXXXXXXXX   X   X   X       X      XXXX     X      XXXX ',
				sn: '@re',
				ta: '@re',
				ag: '@re',
				sh: '@re'
			},
			'Break 2 Inverted': {
				ls: 'XXXXXXXXXXXXXXXXX   X   X   X   X X    X X      X X    X X      X X    X X      X X    X X      X   X   X   X   XXXXXXXXXXXXXXXX',
				ms: '@ls',
				hs: '@ls',
				re: 'XXXXXXXXXXXXXXXXX   X   X   X       X      XXXX     X      XXXX     X      XXXX     X      XXXX X   X   X   X   XXXXXXXXXXXXXXXX',
				sn: '@re',
				ta: '@re',
				ag: '@re',
				sh: '@re'
			}
		},
		exampleSong: [ "Tune", "Break 2", "Tune", "Break 2 Inverted", "Tune" ]
	},
	"Keep Moving": {
		categories: ["new", "uncommon", "tricky"],
		sheet: sheetUrl + "keep-moving.pdf",
		descriptionFilename: "keep-moving",
		patterns: {
			Tune: {
				loop: true,
				ls: "    X       X       X       X       X       X       X       X X ",
				ms: "XXX     XXX     XXX     X X X  XXXX     XXX     XXX     X X X   ",
				hs: "      X       X       X XXXXX X       X       X       X XXXXXXX ",
				re: "f   XXX f XXX X f   XXX f XXX   f   XXX f XXX X f   XXX f XXX   ",
				sn: "X..X..X.X..X..X.X..X..X.X...X...X..X..X.X..X..X.X..X..X.X...f   ",
				ta: "X  XX X X  XX X X  XX X X  XX   X  XX X X  XX X X  XX X X       ",
				ag: "a o a oa o aa a a o a oa o aa   a o a oa o aa a a o a oaooooa   ",
				sh: "X..X..X.X..X..X.X..X..X.X...X...X..X..X.X..X..X.X..X..X.X...X   "
			},
			"Break 1": {
				ls: "XXX   X XXX   X XXX   X X XXX   ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "X...........................f   ",
				ta: "@ls",
				ag: "aaa   o aaa   o aaa   o a ooa   "
			},
			"Break 2": {
				ls: "    X X     X X     X X     X X ",
				ms: "@ls",
				hs: "@ls",
				re: "XXX     XXX     XXX     XX Xf   ",
				sn: "@re",
				ta: "XXX     XXX     XXX     XX XX   ",
				ag: "a o a oa o aa a a o a oa o aa   "
			},
			"Washing Machine Break": {
				ls: "X       X  X X  X       X  XXXX X       X  X X  X       X  XXXX ",
				ms: "@ls",
				hs: "@ls",
				re: "X   X       X  XX   X           X   X       X  XX   X   X       ",
				sn: "............................................................... ",
				ta: "@re",
				ag: "o   o       a  ao   o          oo   o       a  ao   o   a      a",
				sh: "@re"
			}
		},
		exampleSong: ["Tune", "Break 1", "Tune", "Break 2", "Tune", "Washing Machine Break", "Tune"]
	},
	'Pekurinen': {
		categories: [ "uncommon", "tricky", "western" ],
		sheet: sheetUrl + "pekurinen.pdf",
		descriptionFilename: "pekurinen",
		audios:[
			{
			title:"Enregistrement stage",
			url:"https://batucada-la-battante.org/audio/pekurinen.mp3"
			}
		],
		patterns: {
			Tune: {
				loop: true,
				ls: '    X       X X     X     X     ',
				ms: 'X       X       X       X       ',
				hs: 'X       X       X       X     X ',
				re: 'f XXX X XXX X XXf XXX X fXX X   ',
				sn: 'X...X.X..X..X.X.X...X.X..X..X...',
				ta: 'X XX  X XX  X XX  X XX   XX   X ',
				ag: 'a  o  a   o   a a  o  a  aa o   ',
				sh: '................................'
			},
			'Break 1': {
				ls: '        X X X   ',
				ms: '@ls',
				hs: '@ls',
				re: 'X XX Xf X X X   ',
				sn: '@ls',
				ta: '@ls',
				ag: '        o o o a ',
				sh: '@ls'
			},
			'Break 2': {
				ls: '                        X X X   ',
				ms: '@ls',
				hs: '@ls',
				re: '  XX XX   XX XX   XX XX X X X   ',
				sn: '@re',
				ta: '@re',
				ag: 'a       a       a       a a a   ',
				sh: '@re'
			},
			'Break 3': {
				ls: '                                                X X X X X   X   ',
				ms: '        XXX XXX         XXX XXX         XXX XXX             X   ',
				hs: '@ms',
				re: '@ms',
				sn: '@ms',
				ta: 'X X X X         X X X X         X X X X                     X   ',
				ag: '@ms',
				sh: '@ms'
			},
			'Clave Plus': {
				ls: 'X  X  X   XXX   ',
				ms: '@ls',
				hs: '@ls',
				re: '@ls',
				sn: '@ls',
				ta: '@ls',
				ag: '@ls',
				sh: '@ls'
			},
			'Disco Barricade Break': {
				ls: '                X  X  X   XXX   ',
				ms: '@ls',
				hs: '@ls',
				re: '@ls',
				sn: '@ls',
				ta: '@ls',
				ag: '@ls',
				sh: '@ls',
				ot: 'İ Ǐ İ Ǐ Ī ĨĮ Ĳ                  '
			},
			'Bra Break': {
				displayName: "Call Break",
				ls: '                        X  X X  ',
				ms: '@ls',
				hs: '@ls',
				re: 'f XXXX r XXXX r X XX rr X  X X  ',
				sn: '@ls',
				ta: '       X      X      XX X  X X  ',
				ag: '       a      a      aa        a',
				sh: '@ls'
			}
		},
		exampleSong: ['Tune', 'Tune', 'Tune', 'Tune', 'Break 1', 'Tune', 'Tune', 'Tune', 'Tune', 'Break 2', 'Tune', 'Tune', 'Tune', 'Tune', 'Break 3', 'Tune', 'Tune', 'Tune', 'Tune', 'Clave Plus', 'Tune', 'Tune', 'Tune', 'Tune', 'Disco Barricade Break', 'Tune', 'Tune', 'Tune', 'Tune', 'Bra Break', 'Tune', 'Tune', 'Tune', 'Tune']
	},
	'Police': {
		displayName: "Sound of da Police",
		categories: [ "new", "uncommon", "medium" ],
		sheet: sheetUrl + "sound-of-da-police.pdf",
		descriptionFilename: "police",
		video: "https://tube.rhythms-of-resistance.org/videos/embed/a8253384-c3bb-4b9f-a50c-aa954288bb37",
		patterns: {
			Intro: {
				ls: "      XXXXXXX         XXX XXX   ",
				ms: "@ls",
				hs: "@ls",
				ot: "D  D            D  D            ",
			},
			Tune: {
				loop: true,
				ls: "X  X    s   s   X  X    s   s   ",
				ms: "      XXXXXXX         XXX XXX   ",
				hs: "@ms",
				re: "f hf hXhf h Xhrhf hf hXhf h Xhrh",
				sn: "X..X........X...X..X........X...",
				ta: "  XX  XX      XX  XX  XX      XX",
				ag: "a  a  a o a o   a  a  a o a o   ",
				ot: "D  D            D  D            ",
			},
			"Break 1": {
				ls: "X X X X X X X X ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "o o o o o o o o ",
			},
			"Break 2": {
				ls: "X  X            X  X            ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "a  a            a  a            ",
				ot: "D  D            D  D            ",
			},
			"Beast Break": {
				ls: "X  X            X  X            ",
				ms: "@ls",
				hs: "@ls",
				re: "      XXXXXXX         XXX XXX   ",
				sn: "@ls",
				ta: "@ls",
				ag: "      aaaaaaa         aaa aaa   ",
				ot: "D  D            D  D            ",
			},
			"Beast Break Inverted": {
				ls: "      XXXXXXX         XXX XXX   ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "a  a            a  a            ",
				ot: "D  D            D  D            ",
			},
		},
		exampleSong: ["Intro", "Tune", "Tune", "Break 1", "Tune", "Tune", "Break 2", "Tune", "Tune", "Beast Break", "Tune", "Tune", "Beast Break Inverted"]
	},
	'Tech-Punch': {
		displayName: "Tech Punch",
		sheet: sheetUrl + "sound-of-da-police.pdf",
		descriptionFilename: "techpunch",
		patterns: {
			Intro: {
				ls: "X   X   X   X   X   X   X   X X X   X   X   X   X   X   X   X X X   X   X   X   X   X   X   X X X   X   X   X   X   X   X   X X                                                                                                                                 ",
				ms: "@ls",
				hs: "@ls",
				sn: "                                                                r r X r r r X r r r X r r r X r r r X r r r X r r r X r r r X r                                                                                                                                 ",
				ag: "                                                                                                                                o o ao  o o ao  oao oao oo o ao a  o o ao o o ao",
			},
			"Tourne techno": {
				loop: true,
				ls: "X  X    s   s   X  X    s   s   ",
				ms: "      XXXXXXX         XXX XXX   ",
				hs: "@ms",
				re: "f hf hXhf h Xhrhf hf hXhf h Xhrh",
				sn: "X..X........X...X..X........X...",
				ta: "  XX  XX      XX  XX  XX      XX",
				ag: "a  a  a o a o   a  a  a o a o   ",
				ot: "D  D            D  D            ",
			},
			"Break main levée": {
				ls: "X X X X X X X X ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "o o o o o o o o ",
			},
			"Break 1": {
				ls: "X  X            X  X            ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "a  a            a  a            ",
				ot: "D  D            D  D            ",
			},
			"Break killin' in the name of": {
				ls: "X  X            X  X            ",
				ms: "@ls",
				hs: "@ls",
				re: "      XXXXXXX         XXX XXX   ",
				sn: "@ls",
				ta: "@ls",
				ag: "      aaaaaaa         aaa aaa   ",
				ot: "D  D            D  D            ",
			},
			"Tourne ti punch": {
				ls: "      XXXXXXX         XXX XXX   ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "a  a            a  a            ",
				ot: "D  D            D  D            ",
			},
		},
		exampleSong: ["Intro", "Tune", "Tune", "Break 1", "Tune", "Tune", "Break 2", "Tune", "Tune", "Beast Break", "Tune", "Tune", "Beast Break Inverted"]
	},
	'Jungle': {
		displayName: "Jungle",
		sheet: sheetUrl + "sound-of-da-police.pdf",
		descriptionFilename: "jungle",
		patterns: {
			"Tourne 1": {
				loop: true,
				hs: "X    X  X    XXXX    X X X X X  ",
				re: "XhrhXhrhXhrhXhrrXhrhXhrhXhrhXhrr",
				sn: "..X...X...X...X...X...X...X...XX",
				sh: "..X...X...X...X...X...X...X...XX",
			},
			"Break": {
				ls: "XXXXXXXXXXXXX   ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "ooooooooooooo   ",
				ot: "              A ",
			},
			"Tourne 2": {
				loop: true,
				ls: "X XXX  X        X XXX  X        ",
				ms: "        XXXXXXXX        XXXXXXXX",
				hs: "@ms",
				re: "XhrhX hXXhrhXXhXXhrhX hXXhrhXXhX",
				sn: "..X...X...X...XX..X...X...X...XX",
				ta: "XX    XXXX    XXXX    XXX  XXXX ",
				ag: " a aa a  a aooa         oooooooo",
				sh: "..X...X...X...X...X...X...X...XX",
			}
		},
		exampleSong: ["Tourne 1", "Tourne 1", "Break", "Tourne 2", "Tourne 2", "Break", "Tourne 1", "Break", "Tourne 2"]
	},
	'reggae-ragga': {
		displayName: "Reggae Ragga",
		descriptionFilename: "reggae-ragga",
		audios: [
			{
				title:"Enregistrement stage",
				url:"https://batucada-la-battante.org/audio/reggae-ragga.mp3"
			},
			{
			url:"https://la-battante.frama.space/s/oFMYdGe4J66SpgN/download",
			title:"Enregistrement live d'une (très ?) ancienne répet"
		}],
		patterns: {
			"Intro": {
				ls: "            XXXX            XXXX    XXXX    XXXX XX XX XX XX    ",
				ms: "            XXXX            XXXX    XXXX    XXXX XX XX XX XXXXXX",
				hs: "@ms",
				re: "XXXfXXfXXfXX    fXXfXXfXXfXX    fXXf    fXXf   f  f  f  f      ",
				sn: "            XXXX            XXXX    XXXX    XXXX XX XX XX XX    ",
				ta: "@sn",
				ag: "            oooo            oooo    oooo    oooo oo oo oo oo    ",
			},
			"Tourne Reggae": {
				loop:true,
				ls: "X       X       X       X       ",
				ms: "    X X     XXXX    X X     XXXX",
				hs: "@ms",
				re: "rXXhr h rXXhrXh rXXhr h rr Xhr  ",
				sn: "..XX..XX..XXffXX..XX..XX..XXffXX",
				ta: "  XX  X  X X  X   XX  X  X X  X ",
				ag: "o aao aa  aaoaaao aao aa  aaoaaa",
			},
			"Break 1": {
				ls: "X               X               X  X  X         ",
				ms: "                                            XXXX",
				hs: "                                                ",
				re: "                                                ",
				sn: "..XX..XX..XXffXX..XX..XX..XXffXX                ",
				ta: "                                                ",
				ag: "                                                ",
			},
			"Break mains levées": {
				ls: "            XXXXX     X X     X X           XXXXX     X X       ",
				ms: "            XXXXX     X X     X X           XXXXX     X X   XXXX",
				hs: "@ms",
				re: "f XXX f XXX      fXXX    fXXX    f XXf XXf X     fXXX     X     ",
				sn: "@ls",
				ta: "@ls",
				ag: "            aaaaa     a a     a a           aaaaa     a a       ",
			},
			"Break 2": {
				ls: "X  X    X  X    X  X    X X X X ",
				ms: "",
				hs: "",
				re: "      r       r       r         ",
				sn: "      X       X       X         ",
				ta: "",
				ag: "",
			},
			"Tourne Ragga": {
				loop:true,
				ls: "X  X    X  X    ",
				ms: "  X   X   X  XXX",
				hs: "@ms",
				re: "XhrhXhrhXhrhXhrr",
				sn: "..X...X...X..X.X",
				ta: "  X   X   X  X X",
				ag: "o ao  a o ao a a",
			},
		},
		exampleSong: ["Intro", "Tourne Reggae", "Tourne Reggae", "Break 1", "Tourne Reggae", "Break mains levées", "Tourne Reggae", "Break 2", "Tourne Ragga", "Tourne Ragga", "Tourne Ragga"]
	},
	'reggae-de-bourges': {
		displayName: "Reggae de bourges",
		sheet: sheetUrl + "sound-of-da-police.pdf",
		descriptionFilename: "reggae-de-bourges",
		patterns: {
			"Intro": {
				ls: "      XXXXXXX         XXX XXX   ",
				ms: "@ls",
				hs: "@ls",
				ot: "D  D            D  D            ",
			},
			"Tourne 1": {
				loop:true,
				ls: "X  X    s   s   X  X    s   s   ",
				ms: "      XXXXXXX         XXX XXX   ",
				hs: "@ms",
				re: "f hf hXhf h Xhrhf hf hXhf h Xhrh",
				sn: "X..X........X...X..X........X...",
				ta: "  XX  XX      XX  XX  XX      XX",
				ag: "a  a  a o a o   a  a  a o a o   ",
				ot: "D  D            D  D            ",
			},
			"Break 1": {
				loop: true,
				ls: "X X X X X X X X ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "o o o o o o o o ",
			},
			"Break 2": {
				loop: true,
				ls: "X X X X X X X X ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "o o o o o o o o ",
			},
			"Break 3": {
				loop: true,
				ls: "X X X X X X X X ",
				ms: "@ls",
				hs: "@ls",
				re: "@ls",
				sn: "@ls",
				ta: "@ls",
				ag: "o o o o o o o o ",
			},
			"Break changement de tourne": {
				ls: "X  X    s   s   X  X    s   s   ",
				ms: "      XXXXXXX         XXX XXX   ",
				hs: "@ms",
				re: "f hf hXhf h Xhrhf hf hXhf h Xhrh",
				sn: "X..X........X...X..X........X...",
				ta: "  XX  XX      XX  XX  XX      XX",
				ag: "a  a  a o a o   a  a  a o a o   ",
				ot: "D  D            D  D            ",
			},
			"Tourne 2": {
				loop:true,
				ls: "X  X    s   s   X  X    s   s   ",
				ms: "      XXXXXXX         XXX XXX   ",
				hs: "@ms",
				re: "f hf hXhf h Xhrhf hf hXhf h Xhrh",
				sn: "X..X........X...X..X........X...",
				ta: "  XX  XX      XX  XX  XX      XX",
				ag: "a  a  a o a o   a  a  a o a o   ",
				ot: "D  D            D  D            ",
			},
			"Breack packman": {
				ls: "X  X    s   s   X  X    s   s   ",
				ms: "      XXXXXXX         XXX XXX   ",
				hs: "@ms",
				re: "f hf hXhf h Xhrhf hf hXhf h Xhrh",
				sn: "X..X........X...X..X........X...",
				ta: "  XX  XX      XX  XX  XX      XX",
				ag: "a  a  a o a o   a  a  a o a o   ",
				ot: "D  D            D  D            ",
			},
		},
		exampleSong: ["Intro", "Tune", "Tune", "Break 1", "Tune", "Tune", "Break 2", "Tune", "Tune", "Beast Break", "Tune", "Tune", "Beast Break Inverted"]
	},
	'enredo': {
		displayName: "Enredo",
		sheet: sheetUrl + "sound-of-da-police.pdf",
		descriptionFilename: "enredo",
		patterns: {
			Tourne: {
				loop:true,
				ls: "    X       X       X       X       X       X       X       X   ",
				ms: "X       X       X       X       X       X       X       X       ",
				hs: "    X X     XX X    X X   X  X X    X X     XX X    X X   X  X X",
				re: "XXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrhXXrh",
				sn: "X..X..X.X..X.ff.X..X..X.X..X.ff.X..X..X.X..X.ff.X..X..X.X..X.ff.",
				ta: "X           XX XX           XX XX   XX XX   XX X  X   X   X  X X",
				ag: " a aa o o a ao o a aa o a o ao o a aa o o a ao o a aa o a o ao o",
				sh: "X..XX..XX..XX..XX..XX..XX..XX..XX..XX..XX..XX..XX..XX..XX..XX..X"
			},
			"Break enroulé": {
				ls: "                  X                       X                 X                       X           ",
				ms: "                        X                       X                       X                       ",
				hs: "                                                                                                ",
				re: "X  X     X  X     X     X  f    X  X            X  X  r  h  X  X  r  h  X  X  r  h  X  X  r  h  ",
				sn: "X  X     X  X     X     X                       X  .  .  X  .  .  X  .  X  .  .  X  .  f  f  .  ",
				ta: "X  X     X  X     X     X                       X   X   X   X   X   X   X   X   X   X   X   X   ",
				ag: "a  a     a  a     o     a                                                                       ",
				sh: "X  .  .  .  X     X     X                       X  .  .  X  X  .  .  X  X  .  .  X  X  .  .  X  ",
				time: 12
			},
			"Break 4": {
				ls: "            X                             X                                                     X                                         X     X                                   X     X     X                             X     X     X     X                             X     X                                         X     X                       X                       X           X   X   X   X   X   X   X                 X                 X                       X           ",
				ms: "X                                               X                                               X                                         X     X                                   X     X     X                             X     X     X     X                             X     X                                         X     X                       X                       X           X   X   X   X   X   X   X                       X                       X                       ",
				hs: "            X     X                             X                                               X                                         X     X                                   X     X     X                             X     X     X     X                             X     X                                         X     X                       X                       X           X   X   X   X   X   X   X                                                                       ",
				re: "X  X  r  h  X  X  r  h  X  X     X  X     X     X  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  X     X  X  X     X                             X     X  X  X     X                             X                       X                       X   X   X   X   X   X   X        f  X           X  X  r  h  X  X  r  h  X  X  r  h  X  X  r  h  ",
				sn: "X  .  .  X  .  .  X  .  X  X     X  X     X     X                                               X                                         X     X                                   X     X     X                             X     X     X     X                             X     X                                         X     X                       X                       X           X   X   X   X   X   X   X                       X  .  .  X  .  .  X  .  X  .  .  X  .  f  f  .  ",
				ta: "X                       X  X     X  X     X     X                                               X                                         X     X                                   X     X     X                             X     X     X     X                             X     X                                         X     X                       X                       X           X   X   X   X   X   X   X                       X   X   X   X   X   X   X   X   X   X   X   X   ",
				ag: "   a     a  a     o     a  a     a  a     o     a                                               o                                         o     o                                   o     o     o                             o     o     o     o                             o     o                                         o     o                       o                       o           o   o   o   o   o   o   o                                                                       ",
				sh: "X  .  .  X  X  .  .  X  X  .  .  .  X     X     X                                               X                                         X     X                                   X     X     X                             X     X     X     X                             X     X                                         X     X                       X                       X           X   X   X   X   X   X   X                       X  .  .  X  X  .  .  X  X  .  .  X  X  .  .  X  ",
				time: 12
			},

		},
		exampleSong: ["Tourne", "Break enroulé", "Tourne", "Break 4", "Tourne"]
	},
	'joy-of-friends': {
		displayName: "Joy of Friends",
		descriptionFilename: "joy-of-friends",
		patterns: {
			"Tune": {
				loop:true,
				"ls": "X X       X",
				"ms": "    X  X",
				"hs": "            X X",
				"sn": "X..X..XXX.......",
				"ta": "X X  X X XXX",
				"ag": "o   a a o   aaoo",
				"sh": "X..X....X..X....",
				"length": 4
			}
		}
	}
};

const defaultTunes: { [tuneName: string]: Tune } = { };

for(const i in rawTunes) {
	const tune = rawTunes[i];

	const newTune = clone(tune) as any as Tune;

	for(const j in tune.patterns) {
		const pattern = tune.patterns[j];
		const newPattern = clone(pattern) as any as Pattern;
		if(!newPattern.time && tune.time)
			newPattern.time = tune.time;

		for(const k of config.instrumentKeys) {
			const thisPattern = pattern[k] = pattern[k] || "";
			const m = thisPattern.match(/^@([a-z]{2})$/);
			if(m)
				newPattern[k] = clone(newPattern[m[1] as Instrument]);
			else {
				newPattern[k] = thisPattern.split('');
				newPattern.length = Math.max(newPattern.length || 0, newPattern[k].length - (pattern.upbeat || 0));
			}

			if(k == "ag")
				newPattern[k] = newPattern[k].map(function(it) { return it == "X" ? "o" : it; });
		}

		newPattern.length = Math.ceil(newPattern.length / (newPattern.time || 4));
		if (newPattern.length % 4) {
			// eslint-disable-next-line no-console
			console.error(`Unusual length ${newPattern.length} for ${j} of ${i}.`);
		}

		newTune.patterns[j] = normalizePattern(newPattern);
	}

	defaultTunes[i] = normalizeTune(newTune);

	const unknown = (defaultTunes[i].exampleSong || [])
		.map((patternName) => typeof patternName === 'string' ? patternName : patternName.patternName)
		.filter((patternName) => !defaultTunes[i].patterns[patternName]);
	if(unknown.length > 0) {
		// eslint-disable-next-line no-console
		console.error(`Unknown breaks in example song for ${i}: ${unknown.join(", ")}`);
	}
}

Object.defineProperty(defaultTunes, "getPattern", {
	configurable: true,
	value: function(tuneName: string | PatternReference, patternName?: string): Pattern | null {
		if(Array.isArray(tuneName)) {
			patternName = tuneName[1];
			tuneName = tuneName[0];
		}

		return this[tuneName]?.patterns[<string> patternName];
	}
});

Object.defineProperty(defaultTunes, "firstInSorting", {
	configurable: true,
	value: [ "General Breaks", "Special Breaks", "Shouting Breaks" ]
});

interface DefaultTunesMethods {
	getPattern(tuneName: string, patternName?: string): Pattern | undefined;
	getPattern(patternReference: PatternReference): Pattern | undefined;
	firstInSorting: Array<string>;
}

type DefaultTunes = Record<string, Tune> & DefaultTunesMethods;

export default defaultTunes as DefaultTunes;
