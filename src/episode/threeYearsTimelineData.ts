import {
  FULL_SUBTITLE_POLICY,
  resolveSubtitleAt,
  SubtitleCue,
  SubtitlePolicy,
} from '../engine/subtitles';
import type { SfxCue, ShotSize } from './timelineData';

/** Exact probed duration of public/assets/aistudio/__________________________________e1bf2a8d.mp3 */
export const THREE_YEARS_DURATION = 356.945;
export const THREE_YEARS_VOICEOVER_URL = '/assets/aistudio/__________________________________e1bf2a8d.mp3';
/** Full-story Arabic subtitles enabled by default (configurable per episode) */
export const THREE_YEARS_DEFAULT_SUBTITLE_POLICY: SubtitlePolicy = FULL_SUBTITLE_POLICY;

export type ThreeYearsActId =
  | 'doorKnock'
  | 'graveReveal'
  | 'alarmStairs'
  | 'apartmentClues'
  | 'secretRoom'
  | 'confrontation'
  | 'sunsetReturn';

export interface ThreeYearsShotMeta {
  id: string;
  start: number;
  end: number;
  act: ThreeYearsActId;
  loopLabel: string;
  size: ShotSize;
  title: string;
  note: string;
}

export type ThreeYearsSpeakerId = 'hamad' | 'mother' | 'father' | 'hamadScreen';

export interface ThreeYearsDialogueCue {
  speaker: ThreeYearsSpeakerId;
  start: number;
  end: number;
  line: string;
}

export const THREE_YEARS_ACTS: {
  id: ThreeYearsActId;
  label: string;
  arLabel: string;
  start: number;
  color: string;
}[] = [
  { id: 'doorKnock', label: 'The Knock', arLabel: 'الدق والباب', start: 0, color: '#6E85A3' },
  { id: 'graveReveal', label: 'The Photo', arLabel: 'الصورة والاسم', start: 34.0, color: '#8C6262' },
  { id: 'alarmStairs', label: '09:12 & Blue Tape', arLabel: 'المنبّه والشريط', start: 66.5, color: '#3B82F6' },
  { id: 'apartmentClues', label: 'Apartment Clues', arLabel: 'أدلة الشقة', start: 143.0, color: '#C08A47' },
  { id: 'secretRoom', label: 'The Room & Video', arLabel: 'الغرفة والتسجيل', start: 175.5, color: '#708496' },
  { id: 'confrontation', label: 'The Truth', arLabel: 'المواجهة والاتفاق', start: 235.5, color: '#A38B70' },
  { id: 'sunsetReturn', label: 'Sunset Chain', arLabel: 'العودة والسلسلة', start: 338.0, color: '#E09A48' },
];

/**
 * 30 contiguous shots (0.00s -> 356.945s) synced directly to the attached
 * voiceover recording `__________________________________e1bf2a8d.mp3`.
 */
export const THREE_YEARS_SHOTS: ThreeYearsShotMeta[] = [
  // ACT 1: THE KNOCK & MORNING FLASHBACK (00:00.0 - 00:34.0)
  { id: 'T01', start: 0.0, end: 6.6, act: 'doorKnock', loopLabel: 'بيت الأم — الصباح', size: 'Close-Up', title: 'Knock & Brass Door Chain', note: 'Opens on Hamad’s hand knocking; door cracks behind brass chain; Mother peeks out.' },
  { id: 'T02', start: 6.6, end: 13.8, act: 'doorKnock', loopLabel: 'بيت الأم — الصباح', size: 'OTS', title: '“Don’t Say That Again”', note: 'Mother steps back behind chain: same sentence yesterday and the day before.' },
  { id: 'T03', start: 13.8, end: 24.8, act: 'doorKnock', loopLabel: 'قبل عشر دقائق — الشقة', size: 'Wide', title: 'Ten Minutes Earlier — Passing the End Door', note: 'Cut to apartment morning prep: waking early, shirt on, walking past the locked end door.' },
  { id: 'T04', start: 24.8, end: 34.0, act: 'doorKnock', loopLabel: 'الممر — المفتاح المفقود', size: 'Medium', title: 'Missing Mother’s Key & Second Knock', note: 'Checking jacket pocket (apartment key 204 there, Mother’s key gone); back at Mother’s door.' },

  // ACT 2: THE GRAVE PHOTO & RETREAT (00:34.0 - 01:06.5)
  { id: 'T05', start: 34.0, end: 47.0, act: 'graveReveal', loopLabel: 'فراغ الباب — الجوال', size: 'Macro', title: 'Grave Photo: Name & 3-Year Date', note: 'Mother lifts phone in the door gap; reveals «حمد», then slides finger to expose death 3 years ago.' },
  { id: 'T06', start: 47.0, end: 55.2, act: 'graveReveal', loopLabel: 'بيت الأم — الصدمة', size: 'OTS', title: '“I Chose Its Place, Hamad”', note: 'Hamad tries to laugh it off; Mother speaks his name for the first time with quiet grief.' },
  { id: 'T07', start: 55.2, end: 66.5, act: 'graveReveal', loopLabel: 'الممر — إغلاق الباب', size: 'Medium', title: 'Reaching Hand Pulls Back & Door Closes', note: 'Mother reaches as if to touch his face, pulls back, warns him before returning, closes door.' },

  // ACT 3: 09:12 ALARM, STAIRWELL, BLUE TAPE & CUP MEMORY (01:06.5 - 02:23.0)
  { id: 'T08', start: 66.5, end: 79.0, act: 'alarmStairs', loopLabel: 'الدرج — 09:12', size: 'Close-Up', title: 'Phone Alarm 09:12', note: 'Phone screen clearly displays 09:12 — «لا تتصل بأحد. افتح التسجيلات» before ringing on the stairs.' },
  { id: 'T09', start: 79.0, end: 90.5, act: 'alarmStairs', loopLabel: 'الدرج — التسجيل الصوتي', size: 'Close-Up', title: 'Yesterday’s Voice Memo', note: 'Single recording from yesterday plays in Hamad’s own voice: go down one floor, don’t answer Dad.' },
  { id: 'T10', start: 90.5, end: 101.0, act: 'alarmStairs', loopLabel: 'الدرج — الشريط الأزرق', size: 'Wide', title: 'Descending Stairs to the Blue Tape', note: 'Full stair walk, hand tracing handrail until stopping at the cobalt-blue adhesive tape strip.' },
  { id: 'T11', start: 101.0, end: 111.5, act: 'alarmStairs', loopLabel: 'الدرج — نَفَس التسجيل', size: 'Medium', title: 'Listening to Held-Back Tears', note: 'Hamad freezes by the blue tape as his recorded voice breathes like someone holding back tears.' },
  { id: 'T12', start: 111.5, end: 127.0, act: 'alarmStairs', loopLabel: 'ذكرى صباح الحادث', size: 'Close-Up', title: 'Shattered Cup Sensory Flashback', note: 'Warm amber kitchen flashback: hands gathering broken cup shards, Mother’s call; snaps back to stairs.' },
  { id: 'T13', start: 127.0, end: 143.0, act: 'alarmStairs', loopLabel: 'الدرج — المفتاح الصغير', size: 'Close-Up', title: 'Blue-Taped Key & Father Calling', note: 'Pulls small silver key wrapped in matching blue tape from trouser pocket; phone buzzes «أبوي».' },

  // ACT 4: APARTMENT CLUES (02:23.0 - 02:55.5)
  { id: 'T14', start: 143.0, end: 155.0, act: 'apartmentClues', loopLabel: 'مدخل الشقة — الجرس', size: 'Close-Up', title: 'Key 204 & Handwritten Doorbell Name', note: 'Big key matches 204, but family name on bell is Father’s handwriting taped over an older name.' },
  { id: 'T15', start: 155.0, end: 162.5, act: 'apartmentClues', loopLabel: 'المطبخ — ملصق السعر', size: 'Close-Up', title: 'Identical Cup With Price Sticker', note: 'Hamad lifts the same cup from the kitchen shelf and spots an unpeeled price sticker underneath.' },
  { id: 'T16', start: 162.5, end: 171.5, act: 'apartmentClues', loopLabel: 'المطبخ — درج المفاتيح', size: 'Macro', title: 'Four Duplicate Keys & Empty Today Slot', note: 'Drawer reveals four identical keys labeled with days of the week; today’s slot stands empty.' },
  { id: 'T17', start: 171.5, end: 175.5, act: 'apartmentClues', loopLabel: 'آخر الممر', size: 'Medium', title: 'Unlocking the End Corridor Door', note: 'Small blue-taped key turns smoothly in the end door lock as a faint cooling fan hum emerges.' },

  // ACT 5: THE SECRET ROOM & RECORDED VIDEO (02:55.5 - 03:55.5)
  { id: 'T18', start: 175.5, end: 186.5, act: 'secretRoom', loopLabel: 'الغرفة الداخلية', size: 'Wide', title: 'Lived-In Office & Ink-Blotched Notebook', note: 'Desk, cooling unit, webcam, chair, and old childhood notebook recognizable by its cover ink stain.' },
  { id: 'T19', start: 186.5, end: 200.0, act: 'secretRoom', loopLabel: 'الدفتر القديم', size: 'Macro', title: 'Two Unseen Pages in Hamad’s Hand', note: 'Last two pages read: «إذا تذكّرت أمي... أبي أقدر أتذكر الثنتين».' },
  { id: 'T20', start: 200.0, end: 214.0, act: 'secretRoom', loopLabel: 'الشاشة — المقطع', size: 'OTS', title: 'Playing Yesterday’s Video', note: 'Monitor shows Hamad in the exact same chair & shirt; he presses Play: «ورّني هالمقطع قبل ما تمسحني».' },
  { id: 'T21', start: 214.0, end: 225.5, act: 'secretRoom', loopLabel: 'الشاشة — صوت الأب', size: 'Close-Up', title: '“Yesterday I Meant It”', note: 'Father’s voice behind the webcam; screen Hamad insists he meant wanting to keep going.' },
  { id: 'T22', start: 225.5, end: 235.5, act: 'secretRoom', loopLabel: 'الشاشة — 09:12', size: 'Close-Up', title: 'Setting 09:12 on Camera', note: 'Video shows yesterday’s Hamad typing 09:12 — everything connects to the stairwell tape.' },

  // ACT 6: CONFRONTATION, TRUTH & AGREEMENT (03:55.5 - 05:38.0)
  { id: 'T23', start: 235.5, end: 245.0, act: 'confrontation', loopLabel: 'دخول الأب', size: 'Wide', title: 'Father’s Key & Sinking by the Door', note: 'Front door unlocks; Father steps to the office doorway, sees the screen, sits down on the floor.' },
  { id: 'T24', start: 245.0, end: 262.0, act: 'confrontation', loopLabel: 'الحقيقة — 3 أعوام', size: 'Medium', title: '“Three Years to Turn You On”', note: 'In near silence, Father reveals the neural reading taken before death and 3 years of rebuilding.' },
  { id: 'T25', start: 262.0, end: 271.0, act: 'confrontation', loopLabel: 'اليد والدفتر', size: 'Close-Up', title: '“Is This My Hand?”', note: 'Quiet beat on Hamad’s hand holding the notebook before Father answers: the hand that wrote those lines.' },
  { id: 'T26', start: 271.0, end: 299.0, act: 'confrontation', loopLabel: 'المواجهة', size: 'Medium', title: 'Lookalike Apartment & Mother’s Fear', note: 'Father explains replicating the apartment and Mother fearing he will return tomorrow forgetting again.' },
  { id: 'T27', start: 299.0, end: 322.0, act: 'confrontation', loopLabel: 'الاتفاق وإيقاف الاستعادة', size: 'Medium', title: '“Ask Me Tomorrow” & Stopping Restore', note: 'Father steadies the notebook page edge, agrees, and stops the restore loop while «حمد» stays on screen.' },
  { id: 'T28', start: 322.0, end: 338.0, act: 'confrontation', loopLabel: 'المطبخ — كأسان ومفتاح', size: 'Medium', title: 'Two Glasses of Water & Mother’s Key', note: 'Feeling only cold and thirsty, Hamad pours two glasses; Father’s fingers linger, then he hands over Mother’s key.' },

  // ACT 7: SUNSET RETURN & THE CHAIN UNLATCHING (05:38.0 - 05:56.945)
  { id: 'T29', start: 338.0, end: 345.0, act: 'sunsetReturn', loopLabel: 'قبل الغروب — بيت الأم', size: 'Close-Up', title: 'Choosing to Knock Instead of Unlock', note: 'Warm amber pre-sunset light; Hamad feels Mother’s key in his pocket yet chooses to knock.' },
  { id: 'T30', start: 345.0, end: 356.945, act: 'sunsetReturn', loopLabel: 'بيت الأم — السلسلة تنفك', size: 'Close-Up', title: 'Two Cups & The Chain Unlatches', note: 'Matches opening chain angle in warm light; two cups on table behind Mother; hand slides chain open -> black.' },
];

export const THREE_YEARS_SUBTITLES: SubtitleCue[] = [
  { start: 0.0, end: 3.9, text: 'تدق باب بيتكم.. أمك تفتح، وتطالعك من ورا السلسلة.' },
  { start: 3.9, end: 6.6, text: 'تقول لها: «يمّه، افتحي.. نسيت مفتاحي».' },
  { start: 6.6, end: 9.8, text: 'تتراجع خطوة وتقول: «لا تقولها مرّة ثانية». — «أقول وش؟»' },
  { start: 9.8, end: 13.8, text: '«نفس الجملة قلتها لي أمس.. وقبل أمس». أنت متأكد إنك توّك صاحي.' },
  { start: 13.8, end: 19.6, text: 'قبل عشر دقايق كنت في شقتك تجهّز للدوام.. صحيت قبل المنبّه ولبست قميصك.' },
  { start: 19.6, end: 24.8, text: 'طلعت من غير ما تقرّب من الباب الثاني في آخر الممر.. حسبته باب مخزن زي كل مرّة.' },
  { start: 24.8, end: 30.8, text: 'فتّشت جيب جاكيتك: مفتاح شقتك معك، بس مفتاح بيت أمك اختفى.' },
  { start: 30.8, end: 34.4, text: 'قلت عادي، أدق عليها وتفتح لي.. وتمد يدك تدق مرّة ثانية.' },
  { start: 34.4, end: 40.6, text: 'قبل تلمس الباب، أمك ترفع جوالها من الفراغ وتوريك صورة لقبر.' },
  { start: 40.6, end: 44.5, text: 'تقرا اسمك كامل: «حمد».. تحت الاسم تاريخ، وإصبعها مغطّي طرفه.' },
  { start: 44.5, end: 47.4, text: 'تحرّك إصبعها، وتشوف العام.. الوفاة قبل ثلاثة أعوام.' },
  { start: 47.4, end: 51.4, text: 'تحاول تضحك وتقول: «يعني تبيني أصدّق إني واقف قدام قبري؟»' },
  { start: 51.4, end: 55.3, text: 'ترد عليك: «أنا اللي اخترت مكانه يا حمد».. أول مرّة اليوم تقول اسمك.' },
  { start: 55.3, end: 61.5, text: 'تمد يدها شوي كأنها بتلمس وجهك، بعدين تشدّها وتسألك إذا أبوك يدري إنك جيت.' },
  { start: 61.5, end: 66.5, text: 'تقول: «إذا قال لك ارجع للشقة، كلّمني قبل ترجع».. وتقفل الباب.' },
  { start: 66.5, end: 73.0, text: 'تطلع جوالك لتدق على أبوك، فتلاقي منبّه مضبوط على 09:12 بعد أقل من دقيقة.' },
  { start: 73.0, end: 79.0, text: 'اسم المنبّه جملتين: «لا تتصل بأحد. افتح التسجيلات».' },
  { start: 79.0, end: 85.4, text: 'يشتغل المنبّه على الدرج.. تفتحه: تسجيل واحد مسجّل أمس، وبصوتك.' },
  { start: 85.4, end: 90.8, text: '«إذا أنت برا بيت أمي، انزل دور واحد.. لا ترد إذا دقّ أبوي، اسمعني أول».' },
  { start: 90.8, end: 96.5, text: 'تنزل الدرج بسرعة.. عند آخر درجة توقف وتشوف شريط لاصق أزرق على الدرابزين.' },
  { start: 96.5, end: 101.2, text: '«أنا حطّيت الشريط.. حتى لو ما تذكرني، أنا اللي ضبطت المنبّه لك».' },
  { start: 101.2, end: 107.6, text: 'الصوت في الجوال كان يتنفّس بنفس طريقتك إذا حاولت ما تبكي.' },
  { start: 107.6, end: 111.8, text: '«تذكر صباح الحادث؟ باقي لك منه شي واحد.. كوب انكسر في المطبخ».' },
  { start: 111.8, end: 119.0, text: 'فجأة تتذكر يدك تلمّ قطع الكوب، وأمك تدق تقول: «لا تطلع وانت مستعجل».' },
  { start: 119.0, end: 127.2, text: 'وقلت لها بكلمك بعد ما أوصل.. وخلاص. كل شي تتذكره يوقف هناك.' },
  { start: 127.2, end: 133.0, text: '«ارجع الشقة.. افتح الباب اللي في آخر الممر.. المفتاح معك من الصبح».' },
  { start: 133.0, end: 138.0, text: 'تمد يدك في جيب البنطلون فتلاقي مفتاح صغير عليه نفس الشريط الأزرق.' },
  { start: 138.0, end: 143.2, text: 'وقتها جوالك يهتز.. أبوك يتصل، ولأول مرّة تتمنى لو إنه ما دقّ.' },
  { start: 143.2, end: 149.2, text: 'ترجع للشقة.. الرقم على المفتاح نفسه، لكن اسم العايلة على الجرس بخط أبوك.' },
  { start: 149.2, end: 155.2, text: 'وتحت الورقة يبان طرف اسم قديم ما تعرفه.' },
  { start: 155.2, end: 162.4, text: 'تدخل المطبخ: على الرف كوب نفس اللي انكسر.. وقاعه عليه ملصق سعر لسه ما انشال.' },
  { start: 162.4, end: 171.2, text: 'تفتح الدرج: أربع نسخ من نفس المفتاح بأسماء أيام الأسبوع.. ومفتاح اليوم مكانه فاضي.' },
  { start: 171.2, end: 176.2, text: 'تروح لآخر الممر.. المفتاح الصغير يلفّ بسلاسة، وتسمع أزيز مروحة خفيف.' },
  { start: 176.2, end: 184.5, text: 'مكتب وجهاز وكرسي قدام كاميرا.. وعلى المكتب دفترك القديم ببقعة حبر على الغلاف.' },
  { start: 184.5, end: 190.8, text: 'آخر صفحتين فيها كلام بخطك ما عمرك شفته:' },
  { start: 190.8, end: 197.2, text: '«إذا تذكّرت أمي من قبل الحادث يتهيأ لي إنها بتفرح فيني، وإذا تذكّرتها اليوم أتذكر إني خوّفتها».' },
  { start: 197.2, end: 200.4, text: 'وتحتها سطر صغير: «أبي أقدر أتذكر الثنتين».' },
  { start: 200.4, end: 207.2, text: 'قدامك على الشاشة مقطع واقف على صورتك بنفس الكرسي وبنفس القميص.. تشغّله.' },
  { start: 207.2, end: 213.6, text: '«يبه، إذا صحيت بكرة وسألتك وش صار، ورّني هالمقطع قبل ما تمسحني مرّة ثانية».' },
  { start: 213.6, end: 218.2, text: 'ويرد أبوك من ورا الكاميرا: «أنت اللي طلبت مني.. قلت ما تقدر تعيش وانت تتذكر».' },
  { start: 218.2, end: 225.4, text: '«طلبت منك أول يوم.. أمس لما قلت لك أبي أكمل كنت خايف برضه، بس كنت أقصدها».' },
  { start: 225.4, end: 235.4, text: 'قبل ينتهي المقطع، تشوف نفسك تكتب موعد المنبّه 09:12.. أنت اللي حطّيت الشريط.' },
  { start: 235.4, end: 243.0, text: 'تسمع مفتاح أبوك في الباب.. يجي عند الغرفة ويعرف إنك شفت المقطع، فيقعد على الأرض.' },
  { start: 243.0, end: 250.2, text: 'تسأله: «وش صار لي؟» — «بعد الحادث، جسم حمد ما تحمّل.. قبل يموت أخذوا قراءة لنشاط مخّه».' },
  { start: 250.2, end: 256.4, text: '«بنينا منها شي يقدر يتعلّم ويتذكّر.. أخذ الموضوع ثلاث أعوام لين قدرت أشغّلك».' },
  { start: 256.4, end: 262.4, text: '«والصباح اللي تتذكره آخر شي واضح من ذاكرتك.. كل مرّة أرجّعك له تحسبه صباح اليوم».' },
  { start: 262.4, end: 270.6, text: 'تطالع يدك اللي شايلة الدفتر: «هذي يدي؟» — «هذي اليد اللي كتبت الكلام اللي في الدفتر».' },
  { start: 270.6, end: 279.0, text: 'يقول إنه أخذ الشقة لتشبه شقتك القديمة حتى تسمع الحقيقة منه.. لكنك كل مرّة تطلع لأمك بدري.' },
  { start: 279.0, end: 289.2, text: '«يعني ما كانت خايفة مني بس.. كانت خايفة أرجع لها بكرة وأنا ما أتذكر وش قلت لها».' },
  { start: 289.2, end: 299.2, text: 'يهز راسه: أول يوم طلبت يرجّعك، واليوم الثاني لما قلت خلّني أكمل خاف عليك وسوّى نفس الشي.' },
  { start: 299.2, end: 304.2, text: 'تفتح الدفتر على آخر صفحة وتعطيه يقرا السطر.. أصابعه تثبّت الورقة من طرفها.' },
  { start: 304.2, end: 311.5, text: '«إذا رجعت لك اليوم وقلت امسح هاللي صار، تعطيني لين بكرة قبل تسويها؟» — «أقدر».' },
  { start: 311.5, end: 317.6, text: '«طيب، من اليوم اسألني بكرة». يمد يده للجهاز ويوقف الاستعادة.. واسمك يظل على الشاشة.' },
  { start: 317.6, end: 325.8, text: 'تسمع المروحة تبطئ.. كل اللي تحس فيه إنك بردان، وتبي تشرب ماء.' },
  { start: 325.8, end: 332.2, text: 'تصب كأسين في المطبخ وتمد واحد لأبوك.. يلمس أصابعك ويطوّل شوي قبل يسحب يده.' },
  { start: 332.2, end: 338.2, text: 'قبل تطلع، يطلع مفتاح بيت أمك من درج المطبخ: نسيته على المكتب أمس، ويعطيك إياه.' },
  { start: 338.2, end: 345.2, text: 'قبل الغروب ترجع لبيت أمك.. المفتاح في جيبك، تحس فيه وانت ترفع يدك، بس تدق الباب.' },
  { start: 345.2, end: 351.8, text: 'تنفتح فتحة صغيرة.. تشوف أمك، وتلمح كوبين على الطاولة وراها، كوبك تاركه فاضي.' },
  { start: 351.8, end: 356.2, text: '«يمّه، هذي ثاني مرّة أدق عليك اليوم.. وأنا أتذكّر الأولى». وتسمع السلسلة وهي تنفك.' },
];

export const THREE_YEARS_DIALOGUE_CUES: ThreeYearsDialogueCue[] = [
  { speaker: 'hamad', start: 4.2, end: 6.4, line: 'يمّه، افتحي. نسيت مفتاحي.' },
  { speaker: 'mother', start: 7.5, end: 9.2, line: 'لا تقولها مرّة ثانية.' },
  { speaker: 'hamad', start: 9.3, end: 9.9, line: 'أقول وش؟' },
  { speaker: 'mother', start: 10.0, end: 12.2, line: 'نفس الجملة قلتها لي أمس. وقبل أمس.' },
  { speaker: 'hamad', start: 48.2, end: 51.0, line: 'يعني تبيني أصدّق إني واقف قدام قبري؟' },
  { speaker: 'mother', start: 51.6, end: 53.6, line: 'أنا اللي اخترت مكانه يا حمد.' },
  { speaker: 'mother', start: 62.0, end: 65.2, line: 'إذا قال لك ارجع للشقة، كلّمني قبل ترجع.' },
  { speaker: 'hamadScreen', start: 207.5, end: 213.2, line: 'يبه، إذا صحيت بكرة وسألتك وش صار، ورّني هالمقطع قبل ما تمسحني مرّة ثانية.' },
  { speaker: 'hamadScreen', start: 218.5, end: 224.8, line: 'طلبت منك أول يوم. أمس لما قلت لك أبي أكمل، كنت خايف برضه. بس كنت أقصدها.' },
  { speaker: 'hamad', start: 243.4, end: 244.6, line: 'وش صار لي؟' },
  { speaker: 'father', start: 245.2, end: 261.8, line: 'بعد الحادث، جسم حمد ما تحمّل...' },
  { speaker: 'hamad', start: 264.6, end: 265.6, line: 'هذي يدي؟' },
  { speaker: 'father', start: 266.8, end: 269.6, line: 'هذي اليد اللي كتبت الكلام اللي في الدفتر.' },
  { speaker: 'hamad', start: 283.5, end: 288.8, line: 'يعني هي ما كانت خايفة مني بس...' },
  { speaker: 'hamad', start: 304.2, end: 308.8, line: 'إذا رجعت لك اليوم وقلت لك امسح هاللي صار، تقدر تعطيني لين بكرة قبل تسويها؟' },
  { speaker: 'father', start: 309.8, end: 310.7, line: 'أقدر.' },
  { speaker: 'hamad', start: 311.6, end: 313.2, line: 'طيب، من اليوم اسألني بكرة.' },
  { speaker: 'hamad', start: 352.0, end: 355.0, line: 'يمّه، هذي ثاني مرّة أدق عليك اليوم. وأنا أتذكّر الأولى.' },
];

/**
 * Precision tactile Foley & ambient SFX cues synced to exact story beats
 * (scaled by master 14% SFX level — crisp opening knock & final brass chain unlatch!).
 */
export const THREE_YEARS_SFX_CUES: SfxCue[] = [
  // Opening knock & brass door chain
  { id: 'ty-knock-1', at: 0.15, clip: 'land-c5089052.mp3', gain: 0.72, rate: 1.48 },
  { id: 'ty-knock-2', at: 0.48, clip: 'land-c5089052.mp3', gain: 0.66, rate: 1.44 },
  { id: 'ty-knock-3', at: 0.82, clip: 'land-c5089052.mp3', gain: 0.62, rate: 1.5 },
  { id: 'ty-chain-1', at: 1.85, clip: 'clink-169430e3.mp3', gain: 0.56, rate: 0.92 },
  { id: 'ty-chain-2', at: 2.15, clip: 'clink-169430e3.mp3', gain: 0.42, rate: 1.08 },
  { id: 'ty-step-back', at: 6.75, clip: 'step-60144e17.mp3', gain: 0.36, rate: 0.92 },

  // Apartment morning prep flashback
  { id: 'ty-prep-step', at: 19.8, clip: 'step-60144e17.mp3', gain: 0.34, rate: 0.98 },
  { id: 'ty-keys-pocket', at: 26.2, clip: 'clink-169430e3.mp3', gain: 0.42, rate: 1.32 },

  // Phone in door gap & door closing
  { id: 'ty-phone-click', at: 36.4, clip: 'copy_click-6f20900a.mp3', gain: 0.32, rate: 1.05 },
  { id: 'ty-door-close', at: 65.4, clip: 'switch_off-9588c15a.mp3', gain: 0.62, rate: 0.78 },
  { id: 'ty-door-latch', at: 65.75, clip: 'land-c5089052.mp3', gain: 0.55, rate: 0.85 },

  // 09:12 Alarm & voice memo on stairs
  { id: 'ty-alarm-ring-1', at: 79.2, clip: 'ding-a322cf81.mp3', gain: 0.52, rate: 1.18 },
  { id: 'ty-alarm-ring-2', at: 80.1, clip: 'ding-a322cf81.mp3', gain: 0.46, rate: 1.18 },
  { id: 'ty-memo-tap', at: 84.0, clip: 'copy_click-6f20900a.mp3', gain: 0.44, rate: 1.0 },
  { id: 'ty-stairs-1', at: 91.0, clip: 'step-60144e17.mp3', gain: 0.44, rate: 1.04 },
  { id: 'ty-stairs-2', at: 91.6, clip: 'step-60144e17.mp3', gain: 0.42, rate: 0.98 },
  { id: 'ty-stairs-3', at: 92.2, clip: 'step-60144e17.mp3', gain: 0.4, rate: 1.02 },
  { id: 'ty-stairs-4', at: 92.8, clip: 'step-60144e17.mp3', gain: 0.38, rate: 0.95 },

  // Shattered cup memory flashback & Dad calling vibration
  { id: 'ty-cup-shatter', at: 110.4, clip: 'shatter-cde6184c.mp3', gain: 0.54, rate: 1.02 },
  { id: 'ty-cup-shards', at: 113.2, clip: 'clink-169430e3.mp3', gain: 0.34, rate: 1.38 },
  { id: 'ty-small-key', at: 134.5, clip: 'clink-169430e3.mp3', gain: 0.44, rate: 1.45 },
  { id: 'ty-phone-vib-1', at: 137.4, clip: 'buzzer-0dc58156.mp3', gain: 0.24, rate: 0.56 },
  { id: 'ty-phone-vib-2', at: 139.2, clip: 'buzzer-0dc58156.mp3', gain: 0.22, rate: 0.56 },

  // Apartment clues: doorbell, mug, key drawer, end door
  { id: 'ty-apt-key', at: 145.0, clip: 'clink-169430e3.mp3', gain: 0.38, rate: 1.15 },
  { id: 'ty-cup-lift', at: 157.8, clip: 'clink-169430e3.mp3', gain: 0.36, rate: 0.94 },
  { id: 'ty-drawer-open', at: 162.8, clip: 'select_draw-234903d8.mp3', gain: 0.46, rate: 0.88 },
  { id: 'ty-drawer-keys', at: 164.6, clip: 'clink-169430e3.mp3', gain: 0.42, rate: 1.28 },
  { id: 'ty-room-key-turn', at: 173.2, clip: 'switch_off-9588c15a.mp3', gain: 0.52, rate: 1.12 },
  { id: 'ty-fan-hum-open', at: 175.4, clip: 'power_hum-ae629acb.mp3', gain: 0.28, rate: 0.82 },

  // Notebook pages & recorded video play
  { id: 'ty-notebook-turn', at: 186.8, clip: 'paper_land-e0d75d32.mp3', gain: 0.46, rate: 0.96 },
  { id: 'ty-video-play', at: 205.8, clip: 'copy_click-6f20900a.mp3', gain: 0.44, rate: 0.95 },
  { id: 'ty-alarm-type', at: 227.5, clip: 'counter_tick-37ca9370.mp3', gain: 0.36, rate: 1.15 },

  // Father arriving & stopping the restore cycle
  { id: 'ty-dad-key', at: 235.6, clip: 'clink-169430e3.mp3', gain: 0.48, rate: 1.05 },
  { id: 'ty-dad-door', at: 236.2, clip: 'switch_off-9588c15a.mp3', gain: 0.52, rate: 0.85 },
  { id: 'ty-dad-step-1', at: 238.4, clip: 'step-60144e17.mp3', gain: 0.42, rate: 0.86 },
  { id: 'ty-dad-step-2', at: 239.3, clip: 'step-60144e17.mp3', gain: 0.4, rate: 0.84 },
  { id: 'ty-dad-sit', at: 242.1, clip: 'land-c5089052.mp3', gain: 0.32, rate: 0.72 },
  { id: 'ty-page-steady', at: 300.6, clip: 'paper_land-e0d75d32.mp3', gain: 0.42, rate: 0.92 },
  { id: 'ty-restore-stop', at: 314.5, clip: 'switch_off-9588c15a.mp3', gain: 0.54, rate: 0.94 },
  { id: 'ty-fan-slowdown', at: 319.2, clip: 'power_down-46ef6bed.mp3', gain: 0.48, rate: 0.78 },

  // Two water glasses & Mother's brass key returned
  { id: 'ty-glass-clink-1', at: 326.2, clip: 'clink-169430e3.mp3', gain: 0.4, rate: 1.24 },
  { id: 'ty-glass-clink-2', at: 327.6, clip: 'clink-169430e3.mp3', gain: 0.36, rate: 1.18 },
  { id: 'ty-drawer-mom-key', at: 333.4, clip: 'select_draw-234903d8.mp3', gain: 0.4, rate: 0.9 },
  { id: 'ty-mom-key-hand', at: 335.4, clip: 'clink-169430e3.mp3', gain: 0.46, rate: 1.22 },

  // Sunset return: pocket key brush, gentle knock, and FINAL BRASS CHAIN UNLATCHING!
  { id: 'ty-sunset-knock-1', at: 344.1, clip: 'land-c5089052.mp3', gain: 0.64, rate: 1.46 },
  { id: 'ty-sunset-knock-2', at: 344.45, clip: 'land-c5089052.mp3', gain: 0.58, rate: 1.42 },
  { id: 'ty-sunset-crack', at: 345.4, clip: 'clink-169430e3.mp3', gain: 0.44, rate: 0.96 },
  { id: 'ty-final-chain-slide', at: 355.15, clip: 'clink-169430e3.mp3', gain: 0.78, rate: 0.92 },
  { id: 'ty-final-chain-unlatch', at: 355.65, clip: 'switch_off-9588c15a.mp3', gain: 0.85, rate: 1.16 },
  { id: 'ty-final-chain-drop', at: 356.05, clip: 'clink-169430e3.mp3', gain: 0.68, rate: 1.28 },
];

export const THREE_YEARS_BOOKMARKS: { label: string; time: number }[] = [
  { label: '1. الدق وسلسلة الباب', time: 0.4 },
  { label: '2. صورة القبر والاسم', time: 39.5 },
  { label: '3. منبّه 09:12', time: 72.0 },
  { label: '4. الشريط الأزرق بالدرج', time: 94.5 },
  { label: '5. ذكرى الكوب المكسور', time: 114.5 },
  { label: '6. درج المفاتيح المكررة', time: 166.0 },
  { label: '7. الدفتر وبقعة الحبر', time: 193.0 },
  { label: '8. المقطع على الشاشة', time: 208.5 },
  { label: '9. اعتراف الأب (3 أعوام)', time: 249.0 },
  { label: '10. إيقاف الاستعادة', time: 315.5 },
  { label: '11. كأسا الماء والمفتاح', time: 328.5 },
  { label: '12. الغروب وفك السلسلة', time: 354.5 },
];

export const getThreeYearsShotAt = (t: number): ThreeYearsShotMeta => {
  const clamped = Math.max(0, Math.min(THREE_YEARS_DURATION - 0.001, t));
  for (let i = 0; i < THREE_YEARS_SHOTS.length; i++) {
    const s = THREE_YEARS_SHOTS[i];
    if (clamped >= s.start && clamped < s.end) return s;
  }
  return THREE_YEARS_SHOTS[THREE_YEARS_SHOTS.length - 1];
};

export const getThreeYearsSubtitleAt = (
  t: number,
  policy: SubtitlePolicy = THREE_YEARS_DEFAULT_SUBTITLE_POLICY,
): SubtitleCue | null => resolveSubtitleAt(THREE_YEARS_SUBTITLES, t, policy);

export const getThreeYearsDialogueAt = (
  speaker: ThreeYearsSpeakerId,
  t: number,
): ThreeYearsDialogueCue | null => {
  for (let i = 0; i < THREE_YEARS_DIALOGUE_CUES.length; i++) {
    const c = THREE_YEARS_DIALOGUE_CUES[i];
    if (c.speaker === speaker && t >= c.start && t <= c.end) return c;
  }
  return null;
};

export const isThreeYearsSpeaking = (speaker: ThreeYearsSpeakerId, t: number): boolean =>
  getThreeYearsDialogueAt(speaker, t) !== null;
