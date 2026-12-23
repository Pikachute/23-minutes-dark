/* story.js: the whole case. Every scene is an async function that talks to a small `ui` interface,
   so the same script runs in the browser and in the automated playtest (tests/playtest.js). */
const Story = (() => {
  /* ---------- evidence ---------- */
  const EV = {
    coroner: ['Coroner\'s note', 'Edmund Hallow, 64. One blow to the back of the head. Died between 9:30 and 10:15 on Thursday night.'],
    heron: ['Bronze heron', 'The murder weapon, from the study floor. Daniel Marsh\'s fingerprints are on it. The police have not told the press what the weapon was.'],
    clock: ['Stopped desk clock', 'An old electric clock from Hallow\'s desk, stopped at 9:42. It has no battery, and it has to be restarted by hand.'],
    scrap: ['Burnt scrap', 'From the study fireplace. The surviving words: "...nium white", "...ot before 1920", "...ot 88".'],
    glove: ['Lady\'s glove', 'Blue leather, embroidered C.H. inside the cuff. Found beside the study armchair, still damp.'],
    phone: ['Telephone record', 'One call left the study on Thursday night: 9:31 pm, two minutes long, to the private line of Julian Ferris.'],
    refs: ['Daniel\'s background', 'No arrests, no debts. Two years with the firm. He sends a third of his pay to a younger sister at nursing school.'],
    blackout: ['Power company log', 'Lightning struck the Hill Road substation. Every house and street lamp on the hill was dark from 9:42 to 10:05 pm.'],
    lab: ['Full lab report', 'Daniel\'s prints are on the heron\'s base only, both thumbs up, as if lifting it straight off a table. The neck, where a killer would grip it, was wiped clean.'],
    pigment: ['Pigment report', 'Daniel\'s carbon copy, dated the day of the murder. Lot 88, a "Verrin of 1780", contains titanium white, a paint not sold before 1920. It is a forgery.'],
    ledger: ['Sign-out ledger', 'Lots 61, 74, 88 and 93 were each signed out overnight before sale. The initials every time: J.F.'],
    photo: ['First police photograph', 'Taken at 10:31 pm on Thursday, before anything was moved. Both drive-side shutters are closed and latched from the inside.'],
    matchbook: ['Matchbook and burnt matches', 'Three spent matches near the hearth and a matchbook under the desk: "The Meridian, members only." Somebody needed light.'],
  };
  /* ---------- statements: [speaker, text, truth] ---------- */
  const ST = {
    greta_shutters: ['greta', 'I closed and latched the study shutters on the drive side at nine o\'clock, before the worst of the storm.', true],
    greta_alone: ['greta', 'There was nobody else in the house that night. Only Mr. Hallow and me.', false],
    greta_clean: ['greta', 'I swept the study at six. Mr. Hallow never allowed smoking in there. Not one match.', true],
    greta_clara: ['greta', 'Miss Clara was upstairs in her old room. She asked me not to say.', true],
    daniel_never: ['daniel', 'I went to the house, but I never set foot in the study.', false],
    daniel_heron: ['daniel', 'The heron was sitting on his papers. I lifted it off by the base, with both hands, to give him my report.', true],
    daniel_call: ['daniel', 'He read my report, then picked up the telephone and said, "Come here. Now. You know why."', true],
    julian_saw: ['julian', 'At ten to ten I saw Daniel through the study window, standing over Edmund. The desk lamp was lit.', false],
    julian_books: ['julian', 'The firm\'s books are spotless. Edmund and I never had a cross word.', false],
    julian_slip: ['julian', 'To take that bronze heron by the neck and bring it down on an old man. It\'s barbaric.', true],
    otis_lad: ['otis', 'The lad ran out of the gate for the quarter-to tram, and the street lamps died right over his head.', true],
    otis_car: ['otis', 'After the lamps went, a dark car rolled up the drive with its headlights off. It had a round badge on the grille, like a globe.', true],
    clara_hotel: ['clara', 'I was at my hotel all evening.', false],
    clara_voices: ['clara', 'After the lights went out I heard my father say, "Eleven years you\'ve had your hand in my pocket."', true],
  };
  const evName = id => EV[id] ? EV[id][0] : ST[id] ? `${NAMES[ST[id][0]]}'s statement` : id;
  const NAMES = { greta: 'Greta', daniel: 'Daniel', julian: 'Julian', otis: 'Otis', clara: 'Clara' };
  const PEOPLE = {
    amadi: ['Detective on the case. Dry, careful, allergic to guesses.', 'She tells you what she knows and labels what she doesn\'t.'],
    greta: ['Housekeeper at Hallow House for thirty-one years.', 'Kind, and loyal to a fault. Pushing her closes the door. Gentleness opens it.'],
    daniel: ['Art restorer, 29. Fired on Thursday afternoon. Charged with the murder.', 'Frightened, and a poor liar. Bluffing him will only frighten him more.'],
    julian: ['Hallow\'s business partner. The People\'s star witness.', 'Charming and generous with his time. He likes an admiring audience.'],
    otis: ['Retired tram driver. Lives across the road from the gate.', 'Rude to anyone with a badge or a briefcase. Notices everything.'],
    clara: ['Hallow\'s daughter, and his only heir.', 'Cold, impatient, and hates being handled. She respects a straight question.'],
    crane: ['Counsel for the defence.', 'Precise and theatrical. He plays hard, but he plays fair.'],
    judge: ['Presiding over the People v. Marsh.', 'Patient until she isn\'t. She remembers every wasted minute.'],
  };

  const fresh = () => ({ ch: 0, ev: [], st: [], mark: {}, trust: { greta: 3, daniel: 3, julian: 3, otis: 2, clara: 2 }, cred: 5, met: ['amadi'], flags: {} });
  let S = fresh(), ui = null;
  class Halt extends Error { }
  const alive = () => { if (ui.halted && ui.halted()) throw new Halt('halt'); };

  /* ---------- verbs ---------- */
  const say = async (w, t, e) => { alive(); if (PEOPLE[w] && !S.met.includes(w)) S.met.push(w); await ui.say(w, t, e); };
  const me = (t, e) => say('ines', t, e);
  const nar = t => say(null, t);
  const has = id => S.ev.includes(id) || S.st.includes(id);
  const gain = async id => { if (!S.ev.includes(id)) { S.ev.push(id); await ui.gain(id, EV[id]); } };
  const note = async id => { if (!S.st.includes(id)) { S.st.push(id); await ui.note(id, ST[id]); } };
  const pick = async (prompt, opts) => { alive(); return ui.choose(prompt, opts.filter(o => o && (o.if === undefined || o.if))); };
  const trust = (w, d) => { S.trust[w] = Math.max(0, Math.min(5, S.trust[w] + d)); ui.trust(w, S.trust[w], d); };
  const cred = async d => { S.cred = Math.max(0, Math.min(5, S.cred + d)); ui.cred(S.cred, d); if (S.cred <= 0) { await removed(); throw new Halt('ended'); } };
  const show = (w, e) => ui.show(w, e);
  const F = S_ => S.flags;

  async function interview(who, topics, o) {
    const done = {}; ui.trust(who, S.trust[who], 0);
    while (true) {
      if (S.trust[who] <= 0) { await o.shut(); break; }
      const list = topics.filter(t => !done[t.id] && (!t.when || t.when()));
      const c = await pick(o.prompt || 'What do you ask?', [...list.map(t => ({ id: t.id, t: t.t })), { id: '_show', t: 'Show evidence', kind: 'tool' }, { id: '_end', t: o.leave || 'End the interview', kind: 'tool' }]);
      if (c === '_end') { if (o.must && !o.must.every(m => done[m])) { await nar(o.mustText || 'Not yet. There is something you still have to ask.'); continue; } break; }
      if (c === '_show') { const e = await ui.present(`Show something to ${NAMES[who]}`, true); if (!e) continue; if (o.show && o.show[e] && !done['s' + e]) { done['s' + e] = 1; await o.show[e](done); } else await o.dull(e); continue; }
      done[c] = 1; await topics.find(t => t.id === c).run(done);
    }
    ui.trust(null);
  }

  async function testimony(who, lines, right, o) {
    let i = 0, miss = 0;
    while (true) {
      alive(); const r = await ui.testify(who, lines.map(l => l.t), i, { rest: o.rest, title: o.title }); i = r.i;
      if (r.act === 'rest') return null;
      if (r.act === 'press') { await lines[i].press(); continue; }
      if (r.act === 'present') {
        const ok = right(i, r.ev); if (ok === true) return r.ev;
        if (ok === 'near') { await say('judge', 'That exhibit may matter, Counsel, but not to the sentence the witness just gave. Choose your moment.', 'think'); continue; }
        miss++; await say(who, o.taunt[(miss - 1) % o.taunt.length], o.tex || 'smug'); await say('judge', ['I fail to see the contradiction, Ms. Marlowe.', 'Counsel, the jury is as lost as I am.', 'You are spending this court\'s patience, Ms. Marlowe.'][(miss - 1) % 3], 'stern'); await cred(-1);
        if (o.hint && miss >= 2) await say('amadi', o.hint, 'think');
      }
    }
  }

  /* ====================================================================== DAY 1 */
  async function d1office() {
    await ui.day(1, 'Friday, 13 November', 'The man on the rug'); await ui.scene('office', { time: 'dawn' }, 'quiet');
    await nar('Port Merrow, 7:10 in the morning. The storm has blown itself out to drizzle. Your coffee is already cold.');
    show('amadi', 'neutral'); await say('amadi', 'Morning, Counselor. You\'ll want to sit down with this one. It came with a name everybody knows.');
    await say('amadi', 'Edmund Hallow. Hallow and Ferris, the auction house. The housekeeper found him on his study floor at ten past ten last night.', 'think');
    const c = await pick('Where do you start?', [{ id: 'how', t: 'How did he die?' }, { id: 'who', t: 'You already have someone, don\'t you?' }, { id: 'you', t: 'You look like you haven\'t slept, Ruth.' }]);
    if (c === 'how') { await say('amadi', 'One blow, back of the head. Whoever it was only needed the one.', 'stern'); } else if (c === 'who') { await say('amadi', 'You always skip to the end of the book.', 'smug'); } else { await say('amadi', 'I sleep on Sundays. Kind of you to notice.', 'warm'); F().kindAmadi = 1; }
    await gain('coroner');
    await say('amadi', 'We picked up Daniel Marsh at one this morning. He restored paintings for the firm until Hallow fired him yesterday afternoon. A witness puts him in the study, and his prints are on the weapon.');
    await me('Fired at four, back by nine, prints on the weapon. That\'s tidy.', 'think'); await say('amadi', 'It is tidy. I don\'t trust tidy before breakfast.', 'cold');
    show(null); await ui.sfx('phone'); await nar('The telephone rings. It is the District Attorney, Colm Harrow, and he does not say good morning.');
    await say('harrow', 'Marlowe. Hallow gave this city a museum. Under the swift-trial rule we are in front of Judge Okonjo on Monday. I want a conviction, not a seminar.');
    const h = await pick('What do you tell him?', [{ id: 'yes', t: '"You\'ll have a conviction."' }, { id: 'truth', t: '"You\'ll have whoever did it."' }, { id: 'time', t: '"Monday is too soon."' }]);
    F().harrow = h; await say('harrow', { yes: 'That is what I like to hear.', truth: 'We have whoever did it. He is in a cell. Try to keep up.', time: 'Monday is what you have. Use it.' }[h]);
    show('amadi', 'smug'); await say('amadi', 'He\'s in a good mood. Come on. I\'ve kept the study sealed for you.');
  }
  async function d1study() {
    await ui.scene('study', {}, 'tense', { place: 'Hallow House, the study' });
    await nar('Edmund Hallow\'s study smells of leather, wax and cold ash. Greta Pell, the housekeeper, has opened the shutters to give the officers some light.');
    await say('amadi', 'Everything is where we found it, apart from him. Tell me what you see.');
    await ui.investigate({
      need: ['heron', 'clock', 'fire', 'glove'], done: 'Leave the study', intro: 'Drag to look around. Choose a marker to examine it.',
      spots: {
        heron: { t: 'Bronze statuette', run: async n => { if (n) return nar('The heron lies on its side, just as it fell.'); await nar('A bronze heron, about a foot tall. It is heavy enough to do what it did.'); await say('amadi', 'That\'s our weapon. Marsh\'s prints are on it. We\'ve kept it out of the papers, so only we and the killer know what was used.'); await gain('heron'); } },
        outline: { t: 'Tape outline', run: async n => { await nar('He fell face down, with his feet toward the fireplace. He had his back turned to whoever hit him.'); if (!n) await me('You don\'t turn your back on a man you fired five hours ago. You turn it on somebody you know.', 'think'); } },
        clock: { t: 'Desk clock', run: async n => { if (n) return nar('Still 9:42.'); await nar('A small electric clock. The cord runs down behind the desk. The hands have stopped at 9:42, and the room\'s other clock is ticking.'); await say('amadi', 'Knocked in the struggle, my sergeant says. He wants to call it the time of death.'); await me('There isn\'t a scratch on it.', 'think'); await gain('clock'); } },
        fire: { t: 'Fireplace', run: async n => { if (n) return nar('Cold ash, and nothing more to find in it.'); await nar('Among the cinders is a corner of typed paper, scorched brown. Three broken lines are still legible.'); await gain('scrap'); await me('Somebody burned a document. People don\'t kill a man and then tidy up his correspondence for fun.', 'think'); } },
        glove: { t: 'Beside the armchair', run: async n => { if (n) return nar('Only the damp patch the glove left behind.'); await nar('A lady\'s glove in blue leather. It is still damp, and the initials C.H. are stitched inside the cuff.'); await say('amadi', 'Clara Hallow, the daughter. She told my officer on the phone that she hasn\'t been to the house in a year.'); await gain('glove'); } },
        shutters: { t: 'Window to the drive', run: async () => { await nar('Tall windows look down on the drive. The green shutters are folded back now, and the brass latches are on the inside.'); F().sawShutters = 1; } },
        terrace: { t: 'Terrace door', run: async () => { await nar('A glass door to the garden terrace. It wasn\'t forced. Rain has washed the flagstones clean of any footprints.'); await say('amadi', 'Three keys. Hallow, the housekeeper, and his partner, Mr. Ferris.'); F().terrace = 1; } },
        painting: { t: 'Painting', run: async () => { await nar('A heron in the reeds, signed Verrin. The bronze on the floor must have been its companion piece.'); } },
      },
    });
    await say('amadi', 'You\'ve gone quiet. I know that quiet.'); await me('I\'d like to talk to the person who found him.');
  }
  async function d1greta() {
    await ui.scene('kitchen', {}, 'quiet', { place: 'Hallow House, the kitchen' }); show('greta', 'sad');
    await nar('Greta Pell has made tea for eleven police officers and drunk none of it herself.'); await say('greta', 'You\'ll be the prosecutor. Sit down, dear, you look frozen. Milk?', 'warm');
    await interview('greta', [
      { id: 'found', t: 'Tell me how you found him.', run: async () => {
        const c = await pick('How do you put it?', [{ id: 'soft', t: 'Take your time. Start wherever you like.', kind: 'Gentle' }, { id: 'hard', t: 'I need exact times, Mrs. Pell.', kind: 'Firm' }]);
        if (c === 'soft') { trust('greta', 1); await say('greta', 'I\'d gone down to the cellar for candles when the lights went. They came back at five past ten, and I went up to see if he wanted his cocoa.', 'sad'); await say('greta', 'He was on the rug. I thought he\'d dropped something and was looking for it. Isn\'t that silly?', 'cry'); }
        else { trust('greta', -1); await say('greta', 'Ten past ten. I looked at the clock because... because one does.', 'worried'); await say('greta', 'I\'d been in the cellar when the lights were out. I\'m sorry. I\'m not used to this.', 'sad'); }
        F().gretaLights = 1; } },
      { id: 'lights', t: 'The lights went out?', when: () => F().gretaLights, run: async () => { await say('greta', 'The whole hill, I think. It was black as your hat. I couldn\'t tell you the minute, I had my arms full of candles.', 'think'); await me('Ruth, get the power company\'s log for Thursday night.'); F().askedLog = 1; } },
      { id: 'evening', t: 'What did you do that evening?', run: async () => { await say('greta', 'The usual things. I swept the study at six. He can\'t bear dust, and he can\'t bear tobacco. Nobody has struck a match in that room in twenty years.', 'neutral'); await note('greta_clean'); await say('greta', 'I shut up the house at nine. The wind was getting up, so I latched the study shutters on the drive side myself. I only opened them this morning, for your officers.', 'think'); await note('greta_shutters'); } },
      { id: 'who', t: 'Who else was in the house?', run: async () => { await say('greta', 'Nobody. Just Mr. Hallow and me. And that poor boy, I suppose, though I never saw him.', 'shifty'); await note('greta_alone'); await nar('She has straightened the sugar bowl three times since you asked.'); } },
      { id: 'daniel', t: 'What did you think of Daniel Marsh?', run: async () => { await say('greta', 'He mended my mother\'s little picture and wouldn\'t take a penny. He eats like a stray. I can\'t make it fit, dear. I\'ve tried all night.', 'sad'); } },
      { id: 'push', t: 'You\'re hiding something from me.', when: () => S.st.includes('greta_alone') && !S.st.includes('greta_clara'), run: async () => { trust('greta', -2); await say('greta', 'I have worked in this house for thirty-one years. Nobody has ever spoken to me like that in my own kitchen.', 'angry'); } },
    ], {
      must: ['evening'], mustText: 'You haven\'t asked what she did on Thursday evening. You will need that.', leave: 'Thank her for the tea', shut: async () => { if (!has('greta_shutters')) { await say('greta', 'I shut the house up at nine, latched the study shutters, and swept in there at six. That is all. Good day.', 'cold'); await note('greta_shutters'); await note('greta_clean'); } await nar('She turns to the sink and stays there. The interview is over.'); },
      show: { glove: async () => {
        await say('greta', 'Oh. Oh, where did you find that?', 'shock');
        const c = await pick('She has gone white.', [{ id: 'soft', t: 'You\'re protecting someone you love. I understand that.', kind: 'Gentle' }, { id: 'hard', t: 'Lying to a prosecutor is a crime.', kind: 'Firm' }]);
        if (c === 'soft' || S.trust.greta >= 4) { trust('greta', 1); await say('greta', 'I practically raised her. She came in soaked at nine and went up to her old room. She asked me not to say, because she and her father weren\'t speaking.', 'cry'); await note('greta_clara'); await say('greta', 'She has a sharp tongue, my Clara. But she isn\'t wicked.', 'sad'); }
        else { trust('greta', -2); await say('greta', 'Then you had better arrest me, hadn\'t you?', 'angry'); } },
        heron: async () => { await say('greta', 'That sits on his desk. He uses it to keep his papers down. Used it.', 'sad'); } },
      dull: async () => { await say('greta', 'I\'m sorry, dear, I don\'t know anything about that.', 'think'); },
    });
    await ui.scene('office', { time: 'night' }, 'quiet'); show('amadi', 'tired'); await say('amadi', 'First day done. What\'s your read on Mrs. Pell?');
    const r = await pick('Your read on Greta', [{ id: 'all', t: 'She told us the truth.' }, { id: 'half', t: 'She\'s honest, but she\'s covering for someone.' }, { id: 'lie', t: 'I don\'t believe a word.' }]); F().readGreta = r;
    await say('amadi', { all: 'Maybe. She couldn\'t look at me when you asked who else was home.', half: 'My thought too. Good people lie for other people. It\'s the hardest kind to spot.', lie: 'Not one word? She cried in the pantry when she thought we\'d gone.' }[r], 'think');
    await say('amadi', 'Open your case file when you get a minute. You can mark every statement as believed or doubted. It helps me to see it written down.');
  }
  /* ====================================================================== DAY 2 */
  async function d2daniel() {
    await ui.day(2, 'Saturday, 14 November', 'Friendly faces'); await ui.scene('cell', {}, 'tense', { place: 'Central Precinct, interview room' }); show('daniel', 'worried');
    await nar('Daniel Marsh has paint under his fingernails and hasn\'t slept. His lawyer, a Mr. Crane, has let him talk to you against advice.');
    await say('daniel', 'You\'re the one who\'s going to put me away. They told me you never lose.', 'worried');
    await interview('daniel', [
      { id: 'why', t: 'Why did you go to the house that night?', run: async () => { await say('daniel', 'To make him listen. He\'d fired me for swapping paintings. I\'ve never stolen so much as a pencil.', 'angry'); await say('daniel', 'I rang the bell at twenty past nine. We talked in the hall. I never went in the study.', 'shifty'); await note('daniel_never'); } },
      { id: 'fired', t: 'Why were you fired?', run: async () => { await say('daniel', 'Somebody told Mr. Hallow that I\'d been switching real pictures for copies. I\'d only just worked out that somebody was.', 'sad'); const c = await pick('Daniel looks at his hands.', [{ id: 'who', t: 'Who told him that?', kind: 'Gentle' }, { id: 'fits', t: 'It sounds as if he was right.', kind: 'Firm' }]); if (c === 'who') { trust('daniel', 1); await say('daniel', 'He wouldn\'t say. Someone he trusted more than me. That\'s a long list, I\'d only been there two years.', 'sad'); } else { trust('daniel', -1); await say('daniel', 'See? You\'ve got it written down already.', 'cold'); } } },
      { id: 'left', t: 'When did you leave?', run: async () => { await say('daniel', 'I ran for the 9:45 tram. Then all the lights went, and the tram never came, so I walked home. Nobody saw me. I know how that sounds.', 'worried'); } },
      { id: 'bluff', t: 'We have a witness who saw you kill him.', run: async () => { trust('daniel', -2); await say('daniel', 'Then your witness is a liar! I don\'t... I want Mr. Crane. I want to stop.', 'shock'); } },
      { id: 'kind', t: 'When did you last eat?', run: async () => { trust('daniel', 1); await say('daniel', 'What? I don\'t know. Thursday.', 'neutral'); await nar('You send the constable out for a sandwich. Daniel looks at it as if it might be a trick, then eats the whole thing.'); } },
    ], {
      must: ['why'], mustText: 'You haven\'t asked him why he was there.', shut: async () => { await nar('Daniel puts his head down on the table. He won\'t say another word today.'); },
      show: {
        heron: async () => {
          const c = await pick('Your fingerprints are on it, Daniel.', [{ id: 'soft', t: 'I think you were scared to tell me. Tell me now.', kind: 'Gentle' }, { id: 'hard', t: 'That\'s one lie. How many more?', kind: 'Firm' }]);
          trust('daniel', c === 'soft' ? 1 : -1); if (S.trust.daniel <= 0) return; await say('daniel', 'All right. I was in the study. I knew how it would look.', 'cry');
          await say('daniel', 'That bird was sitting on his papers. I lifted it off by the base, both hands, it weighs a ton, and I gave him my report. That\'s all I did with it.', 'sad'); await note('daniel_heron');
          if (S.trust.daniel >= 3) { await say('daniel', 'He read it twice. Then he shook my hand. And he rang someone and said, "Come here. Now. You know why."', 'think'); await note('daniel_call'); await me('Who did he ring?'); await say('daniel', 'I didn\'t hear a name. He told me to catch my tram and come back to work on Monday.', 'sad'); } },
        scrap: async () => { await say('daniel', 'That\'s my report! That\'s lot 88. I typed a carbon copy, it\'s at the workshop somewhere, if nobody\'s got rid of it.', 'shock'); F().knowsCopy = 1; },
        clock: async () => { await say('daniel', 'It was going fine when I was in there. I\'d have noticed. I notice things like that.', 'think'); },
      }, dull: async () => { await say('daniel', 'I don\'t know what that is. I\'m sorry.', 'worried'); },
    });
    await nar('In the corridor, the constable shrugs. "They all say they didn\'t do it," he tells you.');
  }
  async function d2julian() {
    await ui.scene('gallery', {}, 'warm', { place: 'Hallow and Ferris, the main gallery' }); show('julian', 'warm');
    await say('julian', 'Ms. Marlowe. Julian Ferris. Forgive the state of me, I have barely stopped shaking since Thursday. Anything you need, it\'s yours.', 'warm');
    await nar('He shakes your hand with both of his. It is the first warm welcome you have had in two days.');
    await interview('julian', [
      { id: 'saw', t: 'Tell me what you saw on Thursday.', run: async () => { await say('julian', 'I was uneasy about Edmund, alone in that storm. I drove up at about ten to ten and stopped below the study window.', 'sad'); await say('julian', 'The desk lamp was on, and there was Daniel, standing over him. I took it for a quarrel and I drove away. I shall regret that until I die.', 'sad'); await note('julian_saw'); await nar('It is a good statement. Clear, sad and complete. A jury would love him.'); } },
      { id: 'firm', t: 'How was business between you and Edmund?', run: async () => { await say('julian', 'Eleven years, and never a cross word. Our books are spotless. I\'d open them to anyone.', 'smile'); await note('julian_books'); } },
      { id: 'daniel', t: 'What sort of man is Daniel Marsh?', run: async () => { await say('julian', 'Gifted. Troubled. I was the one who had to tell Edmund about the missing pictures. I blame myself for not doing it more gently.', 'sad'); F().julianTold = 1; } },
      { id: 'flatter', t: 'You have a remarkable eye, Mr. Ferris. What goes through your mind now?', run: async () => { trust('julian', 1); await say('julian', 'You\'re very kind. What goes through my mind? The waste of it. Edmund had such taste.', 'smile'); await say('julian', 'And to take that bronze heron by the neck and bring it down on an old man. It\'s barbaric. Forgive me.', 'sad'); await note('julian_slip'); await nar('He adjusts his cuff. You write the sentence down exactly as he said it, without quite knowing why.'); } },
      { id: 'hard', t: 'You left your friend with a violent man and told nobody?', run: async () => { trust('julian', -2); await say('julian', 'I have come here in good faith, Ms. Marlowe. I would be sorry to have to bring a lawyer next time.', 'cold'); } },
      { id: 'light', t: 'Do you smoke, Mr. Ferris?', run: async () => { await say('julian', 'Only at my club. The Meridian. You must come to dinner when this is over.', 'smile'); F().meridian = 1; await nar('On his lapel is a small enamel pin, a green globe ringed in gold.'); } },
    ], {
      must: ['saw'], mustText: 'He is your eyewitness. You need his account of Thursday night.', leave: 'Thank him and go', shut: async () => { if (!has('julian_saw')) await note('julian_saw'); await say('julian', 'I think that\'s all I can manage today. My statement is with the detective.', 'cold'); },
      show: { clock: async () => { await say('julian', 'Poor Edmund\'s clock. It must have been smashed in the struggle.', 'sad'); await nar('You didn\'t say it was smashed. It isn\'t.'); }, scrap: async () => { trust('julian', -1); await say('julian', 'I couldn\'t say. Edmund burned all sorts of things.', 'neutral'); await nar('For half a second there is nothing behind his smile at all.'); }, glove: async () => { await say('julian', 'Clara\'s? Oh dear. I would hate to say anything against her. But she does inherit everything, you know.', 'smug'); }, heron: async () => { await say('julian', 'Is that what... how dreadful. I\'d no idea.', 'shock'); F().julianNoIdea = 1; if (has('julian_slip')) await nar('He told you about the heron himself, not five minutes ago.'); } },
      dull: async () => { await say('julian', 'I wish I could help you with that one.', 'neutral'); },
    });
  }
  async function d2night() {
    await ui.scene('office', { time: 'night' }, 'quiet'); show('amadi', 'think'); await say('amadi', 'I can run one thing down before the offices close for Sunday. One. Pick a good one.');
    const c = await pick('Which lead does Ruth follow tonight?', [{ id: 'phone', t: 'Calls made from the study on Thursday' }, { id: 'refs', t: 'Daniel Marsh\'s past' }, { id: 'rest', t: 'None. Go home and sleep, Ruth.' }]); F().lead = c;
    if (c === 'phone') { await nar('She is back in an hour, shaking the rain off a sheet of paper.'); await gain('phone'); await say('amadi', 'He rang his partner at 9:31. Mr. Ferris told you he went up there because he was uneasy about the weather, didn\'t he?', 'stern'); }
    else if (c === 'refs') { await nar('She makes calls until ten o\'clock.'); await gain('refs'); await say('amadi', 'I was hoping for a bar fight. All I got was a landlady who wants to know if he\'s eating.', 'sad'); }
    else { await say('amadi', 'You\'re going soft. I\'ll take it.', 'warm'); F().rested = 1; if (S.cred < 5) S.cred++; }
    const r = await pick('And your read on Julian Ferris?', [{ id: 'good', t: 'The best witness I\'ve ever had.' }, { id: 'smooth', t: 'He\'s a little too good.' }, { id: 'dunno', t: 'I liked him. That bothers me.' }]); F().readJulian = r; await say('amadi', r === 'good' ? 'He did have a lovely handshake.' : 'Nobody grieves in complete sentences. I\'ve seen a lot of it.', 'think');
  }
  /* ====================================================================== DAY 3 */
  async function d3otis() {
    await ui.day(3, 'Sunday, 15 November', 'Difficult people'); await ui.scene('street', {}, 'rain', { place: 'Hill Road, opposite the gate' });
    await nar('The rain is back. Ruth catches up with you under a street lamp and hands over two sheets of paper.'); await say('amadi', 'The power company\'s log, and the full lab work on the heron. Read the second one twice.'); await gain('blackout'); await gain('lab');
    await me('The whole hill was dark from 9:42 to 10:05. So the clock wasn\'t broken in a struggle. It just lost its power.', 'think');
    show('otis', 'angry'); await say('otis', 'If you\'re selling religion, I\'ve got some. If you\'re police, I\'ve had enough of them.', 'angry');
    await interview('otis', [
      { id: 'badge', t: 'I\'m a prosecutor. You\'re required to answer me.', run: async () => { trust('otis', -2); await say('otis', 'Am I, now? I drove the Number 6 for thirty-eight years. I\'ve put bigger people than you off at the next stop.', 'angry'); } },
      { id: 'tram', t: 'Is that a Number 6 driver\'s cap?', run: async () => { trust('otis', 2); await say('otis', 'Thirty-eight years on that line. Never late but once, and that was a cow.', 'warm'); await say('otis', 'Well, you\'ve got eyes, I\'ll give you that. Come in out of the wet. Ask your questions.', 'neutral'); } },
      { id: 'saw', t: 'Did you see anyone at the gate on Thursday night?', run: async () => {
        if (S.trust.otis < 2) { await say('otis', 'I saw rain.', 'cold'); await nar('He knows more than that. He just doesn\'t like you yet.'); F().otisSkip = 1; return; }
        await say('otis', 'I saw the red-haired lad. He came out of that gate like the devil was behind him, for the quarter-to tram. And the street lamps died right over his head.', 'think'); await note('otis_lad'); F().otisLad = 1; } },
      { id: 'saw2', t: 'Ask him again about Thursday night.', when: () => F().otisSkip && !has('otis_lad') && S.trust.otis >= 2, run: async () => { await say('otis', 'The red-haired lad ran out for the quarter-to tram, and the street lamps died right over his head. Nobody can set a clock like an old tram man.', 'think'); await note('otis_lad'); } },
      { id: 'after', t: 'And after the lamps went out?', when: () => has('otis_lad'), run: async () => { await say('otis', 'A car. Big, dark thing, rolled up the drive with its headlights off. Who does that in a storm? I saw a badge on the grille when the lightning went. Round, like a globe.', 'stern'); await note('otis_car'); await me('A globe. You\'re certain?'); await say('otis', 'I\'m old, not blind.', 'angry'); } },
      { id: 'drink', t: 'Had you been drinking, Mr. Brandt?', when: () => has('otis_lad'), run: async () => { trust('otis', -1); await say('otis', 'One rum, for my chest. You ask that fancy partner of his what he\'d been drinking.', 'angry'); await say('otis', 'But you\'re right to ask. The other side will.', 'neutral'); } },
    ], { leave: 'Leave him to his supper', shut: async () => { await nar('The door closes. A moment later the bolt goes across.'); }, show: { blackout: async () => { await say('otis', '9:42. That\'s right. I looked at my watch, it\'s a habit.', 'think'); trust('otis', 1); }, heron: async () => { await say('otis', 'Ugly thing.', 'neutral'); } }, dull: async () => { await say('otis', 'What would I know about that?', 'cold'); } });
  }
  async function d3clara() {
    await ui.scene('harbour', {}, 'quiet', { place: 'The harbour promenade, dusk' }); show('clara', 'cold'); await say('clara', 'You have as long as it takes me to finish this walk. I bury my father on Thursday, so I\'d prefer not to be asked how I feel.', 'cold');
    await interview('clara', [
      { id: 'sorry', t: 'I\'m so sorry for your loss.', run: async () => { trust('clara', -1); await say('clara', 'You never met him, and you\'re not sorry. Next question.', 'cold'); } },
      { id: 'where', t: 'Where were you on Thursday night?', run: async () => { if (has('greta_clara')) { await say('clara', 'At my hotel, all evening.', 'cold'); await note('clara_hotel'); await me('Greta told me you were upstairs.'); trust('clara', 1); await say('clara', 'Then why did you ask? No, don\'t explain. I\'d have done the same.', 'smug'); F().claraIn = 1; } else { await say('clara', 'At my hotel, all evening.', 'cold'); await note('clara_hotel'); } } },
      { id: 'money', t: 'You inherit everything. Did you want him dead?', run: async () => { trust('clara', 1); await say('clara', 'Finally, a real question. No. I wanted him to apologise to me, and now he can\'t.', 'sad'); await say('clara', 'I\'d been trying to make him sell his share for a year. Something was wrong with the firm. He told me I didn\'t understand loyalty.', 'cold'); } },
      { id: 'julian', t: 'What do you think of Julian Ferris?', run: async () => { await say('clara', 'Everybody loves Julian. I\'ve always found that suspicious in a person.', 'cold'); } },
      { id: 'heard', t: 'What did you hear from upstairs?', when: () => F().claraIn, run: async () => {
        const c = await pick('She has stopped walking.', [{ id: 'plain', t: 'Just tell me exactly what you heard.', kind: 'Direct' }, { id: 'soft', t: 'This must be terribly painful for you.', kind: 'Gentle' }]);
        if (c === 'soft') { trust('clara', -1); await say('clara', 'Don\'t.', 'cold'); if (S.trust.clara <= 0) return; }
        await say('clara', 'The lights went out. A few minutes later there were two men\'s voices in the study. I couldn\'t make out the other one.', 'think'); await say('clara', 'But I heard my father. He said, "Eleven years you\'ve had your hand in my pocket." I thought, good, he finally sees it. And I left by the back stairs.', 'sad'); await note('clara_voices');
        await me('You told no one.'); await say('clara', 'I was thirty feet away and I went back to my hotel. Would you be proud of that?', 'cry'); } },
    ], {
      leave: 'Let her go', shut: async () => { await say('clara', 'We\'re finished. Speak to my solicitor.', 'cold'); await nar('Her heels ring on the boards all the way to the end of the pier.'); },
      show: { glove: async () => { trust('clara', 1); await say('clara', 'Well. I wondered where that was.', 'shock'); await say('clara', 'All right. I was in the house. I came for some letters of my mother\'s, and I waited in his study until I lost my nerve. I went upstairs.', 'cold'); F().claraIn = 1; }, phone: async () => { await say('clara', 'He rang Julian? At that hour? He hated the telephone.', 'think'); } },
      dull: async () => { await say('clara', 'Is that supposed to mean something to me?', 'cold'); },
    });
  }
  async function d3workshop() {
    await ui.scene('workshop', {}, 'tense', { place: 'Hallow and Ferris, the restoration workshop' }); await nar('Seven in the evening. Ruth has a warrant and a borrowed key. Daniel\'s ultraviolet lamp is still burning over his last job.');
    await ui.investigate({ need: ['easel', 'ledger', 'cabinet'], done: 'Leave the workshop', intro: 'Drag to look around. Choose a marker to examine it.', spots: {
      easel: { t: 'Canvas on the easel', run: async n => { await nar('Lot 88, a ship at sunset, "by Verrin, 1780". Under the violet light, one patch of sky glows bright blue-green.'); if (!n) await me('Old varnish glows. So does new paint. Daniel was testing which one this is.', 'think'); } },
      ledger: { t: 'Open ledger', run: async n => { if (n) return nar('J.F., J.F., J.F.'); await nar('A record of which paintings left the building overnight, and who signed for them.'); await gain('ledger'); await say('amadi', 'Four pictures out overnight, four pictures sold the week after. Same initials.'); } },
      cabinet: { t: 'Filing cabinet', run: async n => { if (n) return nar('You already have the carbon copy.'); await nar(F().knowsCopy ? 'Daniel said he kept a carbon copy. It is filed under V, for Verrin, exactly where a careful man would put it.' : 'Most of the drawers have been emptied in a hurry. Whoever did it didn\'t think to look under V, for Verrin.'); await gain('pigment'); await me('"Titanium white. Not before 1920." These are the words from the fireplace.', 'shock'); } },
      stack: { t: 'Stacked frames', run: async () => { await nar('Half a dozen canvases, facing the wall. Two of them are the same valley, painted by the same hand. One of the two is still tacky.'); } },
      crates: { t: 'Shipping crates', run: async () => { await nar('Two crates, addressed to a private buyer overseas. No lot numbers, and no insurance.'); } },
    } });
    await me('Daniel wasn\'t stealing these pictures. He caught whoever was.', 'think'); await say('amadi', 'You go to trial against him in fourteen hours.');
    await ui.scene('office', { time: 'night' }, 'quiet'); show('amadi', 'think');
    const c = await pick('It is late. How do you feel about Monday?', [{ id: 'sure', t: 'Daniel could still have done it. We go ahead.' }, { id: 'doubt', t: 'I\'m starting to think we have the wrong man.' }, { id: 'listen', t: 'I want to hear every witness under oath first.' }]); F().eve = c;
    await say('amadi', { sure: 'He could have. I just notice you said it to the window and not to me.', doubt: 'Then be careful tomorrow. You\'ll be the only person in that room who can do anything about it.', listen: 'That I can live with. People lie differently with a hand on the book.' }[c], 'neutral');
  }
  /* ====================================================================== DAY 4 */
  const objections = async (rounds) => {
    for (const r of rounds) {
      ui.cam('defence'); show('crane', r.e || 'smug'); await say('crane', r.q, r.e || 'smug');
      const c = await pick('Do you object?', [{ id: 'pass', t: 'Let him ask it' }, { id: 'spec', t: 'Objection: he is asking her to guess' }, { id: 'badger', t: 'Objection: he is badgering the witness' }, { id: 'rel', t: 'Objection: it has nothing to do with the case' }]);
      if (c !== 'pass') await ui.shout('Objection!', 'ines'); ui.cam('judge'); show('judge', c === r.a ? 'neutral' : 'stern');
      if (c === r.a) { if (c !== 'pass') { await say('judge', r.ok || 'Sustained. Move on, Mr. Crane.', 'stern'); await cred(1); } } else if (c === 'pass') { await say('judge', 'Nothing from the People? Very well.', 'think'); await nar(r.miss); } else { await say('judge', 'Overruled. The question is proper, Ms. Marlowe.', 'stern'); await cred(-1); }
      if (r.after) { ui.cam('witness'); await r.after(c === r.a); }
    }
  };
  async function d4open() {
    await ui.day(4, 'Monday, 16 November', 'The People v. Marsh'); S.cred = Math.min(5, S.cred + 1); ui.cred(S.cred, 0); await ui.scene('court', {}, 'court', { place: 'Superior Court, room one' });
    await nar('Every seat is taken. Daniel Marsh sits beside his lawyer in a borrowed jacket.'); ui.cam('judge'); show('judge', 'neutral'); await say('judge', 'The People versus Daniel Marsh. Ms. Marlowe, Mr. Crane, I expect evidence in this room, not theatre.', 'stern');
    ui.cam('defence'); show('crane', 'smug'); await say('crane', 'I shall do my best to disappoint the gallery, Your Honour.', 'smug');
    await ui.help('Your standing with the judge is shown at the top of the screen. Wrong objections and careless evidence cost you. If it runs out, you are taken off the case.');
    ui.cam('people'); show('ines', 'neutral'); const c = await pick('Your opening statement', [{ id: 'cert', t: '"Daniel Marsh is guilty, and I will prove it beyond any doubt."' }, { id: 'evid', t: '"I will show you the evidence, and ask you to follow it wherever it goes."' }, { id: 'edm', t: '"Edmund Hallow deserves an answer. So does everyone in this room."' }]); F().opening = c;
    await me({ cert: 'Daniel Marsh is guilty, and I will prove it beyond any doubt.', evid: 'I will show you the evidence, and I ask you to follow it wherever it goes.', edm: 'Edmund Hallow deserves an answer. So does everyone in this room.' }[c], c === 'cert' ? 'stern' : 'neutral'); ui.cam('jury'); show(null); await nar({ cert: 'The jury likes certainty. You hope you won\'t have to take it back.', evid: 'Two of the jurors pick up their pencils. Mr. Crane tilts his head at you.', edm: 'In the front row, Clara Hallow looks up for the first time.' }[c]);
  }
  const inCourt = async () => { if (ui.at && ui.at() !== 'court') await ui.scene('court', {}, 'court', { place: 'Superior Court, room one' }); ui.cred(S.cred, 0); }; // when a saved game resumes mid-trial
  async function d4greta() {
    await inCourt();
    ui.cam('witness'); show('greta', 'worried'); await say('ines', 'The People call Greta Pell.'); await nar('You called this witness, so you may not put words in her mouth. Ask open questions.');
    const Q = async (prompt, good, bad, ans, e) => { const c = await pick(prompt, [{ id: 'bad', t: bad }, { id: 'good', t: good }].sort(() => prompt.length % 2 ? 1 : -1)); await me(c === 'good' ? good : bad); if (c === 'bad') { await ui.shout('Objection!', 'crane'); ui.cam('defence'); show('crane', 'smug'); await say('crane', 'Leading the witness. She\'d be ever so grateful to answer for herself.', 'smug'); ui.cam('judge'); show('judge', 'stern'); await say('judge', 'Sustained. Ask, Ms. Marlowe, don\'t tell.', 'stern'); await cred(-1); ui.cam('witness'); show('greta', e); await me(good); } show('greta', e); await say('greta', ans, e); };
    await Q('Establish the evening', 'What did you do in the study that evening?', 'You latched the study shutters at nine, didn\'t you?', 'I swept it at six, and I latched the shutters at nine. The drive side. The wind was dreadful.', 'neutral');
    await Q('Establish the discovery', 'What happened after the lights came back?', 'You found Mr. Hallow just after Daniel Marsh ran away, isn\'t that right?', 'I took up his cocoa at ten past ten, and he was on the rug.', 'sad');
    await objections([
      { q: 'Mrs. Pell, what do you suppose was going through the killer\'s mind?', a: 'spec', e: 'think', miss: 'Greta tries to answer, and gets tangled, and the jury looks away in embarrassment.', after: async ok => { show('greta', ok ? 'neutral' : 'worried'); await say('greta', ok ? 'Thank you, dear.' : 'I... wickedness, I suppose. I don\'t know. I don\'t know what I\'m meant to say.', ok ? 'warm' : 'worried'); } },
      { q: 'You did not see Mr. Marsh in the house at any time. Is that correct?', a: 'pass', e: 'neutral', miss: '', after: async () => { show('greta', 'neutral'); await say('greta', 'No, sir. I never saw him at all.', 'neutral'); } },
      { q: 'You lied to the police about who was in that house. You lied, didn\'t you? How many times? Twice? Ten times?', a: 'badger', e: 'stern', ok: 'Sustained. She is a witness, Mr. Crane, not a drum.', miss: 'Greta is in tears before he sits down.', after: async ok => { show('greta', 'sad'); await say('greta', 'I told one lie, for someone I love. I\'m ashamed of it. Miss Clara was upstairs.', ok ? 'sad' : 'cry'); await note('greta_clara'); } },
    ]);
  }
  const lampRight = (i, e) => ['blackout', 'clock'].includes(e) ? (i === 2 ? true : 'near') : (i === 1 || i === 2) && e === 'greta_shutters' ? true : false;
  const lampLines = () => [
    { t: 'I reached Hallow House at ten to ten. I was worried about Edmund, alone in that storm.', press: async () => { await me('You\'re sure of the time?'); await say('julian', 'Quite sure. I looked at the clock in my car. Ten to ten, on the dot.', 'neutral'); if (has('phone')) { await me('Not because he telephoned you at 9:31?', 'cold'); await say('julian', 'He may have rung. It\'s all a blur.', 'shifty'); } } },
    { t: 'I stopped on the drive, directly below the study window.', press: async () => { await me('You had a clear view?'); await say('julian', 'Perfectly clear. They\'re very tall windows.', 'warm'); } },
    { t: 'The desk lamp was lit. I could see into that room as plainly as I see you now.', press: async () => { await me('The lamp was lit. You\'re certain it was the lamp?', 'think'); await say('julian', 'The green one, on the desk. It was glowing like a beacon.', 'smile'); await nar('Every other window on that hill, you remember, was dark that night.'); } },
    { t: 'Daniel Marsh was standing over Edmund with his arm raised.', press: async () => { await me('Which arm?'); await say('julian', 'The right, I believe. One doesn\'t take notes.', 'sad'); } },
    { t: 'I took it for a quarrel. God forgive me, I drove away.', press: async () => { await me('And you didn\'t telephone, or knock?'); await say('julian', 'I\'ve asked myself that every hour since.', 'sad'); } },
  ];
  async function lampCaught(e) {
    await ui.shout('Hold it!', 'ines');
    if (e === 'greta_shutters') { await me('Mrs. Pell latched those shutters at nine o\'clock. From the drive, you couldn\'t have seen a thing.', 'stern'); show('julian', 'shock'); await say('julian', 'She... she must have missed one. She\'s not young.', 'shifty'); await me('And the lamp? The power company says every light on that hill was dead from 9:42 until 10:05.', 'stern'); }
    else await me('At ten to ten, Mr. Ferris, there wasn\'t a working lamp on that hill. The power was out from 9:42 to 10:05. The clock on his desk stopped with it.', 'stern');
    show('julian', 'shock'); await say('julian', 'I... then it was firelight. Yes. The fire was burning. One doesn\'t stop to think where light comes from.', 'shifty'); F().lamp = 1; await cred(1);
  }
  async function d4julian() {
    await inCourt();
    ui.cam('witness'); show('julian', 'sad'); await me('The People call Julian Ferris.'); await nar('He takes the oath beautifully. This is the witness who wins your case for you.');
    await ui.help('Move through the testimony line by line. Press a line to ask about it, or present evidence that contradicts it. If you are satisfied, end your questions.');
    const e = await testimony('julian', lampLines(), lampRight, { title: 'Julian Ferris: what I saw', rest: 'No further questions', taunt: ['I\'m not sure what you\'re showing me, Ms. Marlowe.', 'I thought we were on the same side.', 'With respect, what has that to do with it?'], hint: 'Ruth passes you a note: "He says he could SEE. See by what?"' });
    if (e) {
      await lampCaught(e); ui.cam('defence'); show('crane', 'shock'); await say('crane', 'Your Honour, I had a very fine cross-examination prepared. My learned friend appears to have eaten it.', 'shock'); ui.cam('judge'); show('judge', 'think'); await say('judge', 'In nineteen years I have not seen a prosecutor take apart her own eyewitness. We\'ll adjourn. I suggest you use the evening, Ms. Marlowe.', 'think');
    } else {
      await me('No further questions.'); ui.cam('defence'); show('crane', 'think'); await say('crane', 'Only one, Mr. Ferris. How far is the drive from that window?', 'think'); ui.cam('witness'); show('julian', 'smile'); await say('julian', 'Thirty feet. I have excellent eyes.', 'smile'); ui.cam('jury'); show(null); await nar('The jury believes him. All twelve of them.'); ui.cam('judge'); show('judge', 'neutral'); await say('judge', 'We\'ll adjourn there.', 'neutral');
    }
    await ui.scene('court', { eve: true }, 'quiet', { place: 'Superior Court, after hours' }); ui.cam('defence'); show('crane', 'neutral'); await say('crane', F().lamp ? 'That cost you something. I\'ve watched people in your chair look the other way for much less.' : 'You had the look of someone with a question, Ms. Marlowe. You didn\'t ask it.', 'think'); await say('crane', 'He didn\'t do it, you know. I say that about all of them. I don\'t always lose sleep over it.', 'sad');
    show(null); await ui.sfx('phone'); await say('harrow', F().lamp ? 'What in God\'s name was that? You wrecked our own witness! Finish this tomorrow. Convict Marsh, or I find someone who will.' : 'Fine work today. Rest your case in the morning and we\'ll have a verdict by lunch.');
    const c = await pick('What do you do?', [{ id: 'more', t: 'Ask Judge Okonjo for one more day to investigate' }, { id: 'rest', t: 'Rest the case, and let the jury decide about Daniel' }]);
    if (c === 'rest') { const d = await pick('This will send the case to the jury with what you have.', [{ id: 'yes', t: 'Rest the case' }, { id: 'no', t: 'No. Ask for the extra day' }]); if (d === 'yes') return hollow(); }
    ui.cam('judge'); show('judge', 'think'); await say('judge', 'One day, Ms. Marlowe. And whatever you bring back to me on Wednesday had better be the truth, not merely a better story.', 'stern');
  }
  /* ====================================================================== DAY 5 */
  async function d5dark() {
    await ui.day(5, 'Tuesday, 17 November', 'Twenty-three minutes'); await ui.scene('office', { time: 'night' }, 'quiet'); show('amadi', 'neutral'); await say('amadi', 'You want to do what?'); await me('Go back to the study tonight. Close it up the way Greta had it, and pull the main fuse at 9:42.', 'think'); await say('amadi', 'You want to stand in the dark for twenty-three minutes.', 'smug'); await me('I want to know what he needed when he stood in it.', 'stern');
    await gain('photo'); await say('amadi', 'Then you\'ll like this. It\'s the first photograph my constable took that night. Look at the windows.');
    await ui.scene('study', { night: true, torch: true }, 'dark', { place: 'Hallow House, 9:42 pm' }); await ui.sfx('power'); await nar('Ruth pulls the fuse. The house goes black. All you have is a torch, and the lightning.');
    await ui.investigate({ dark: true, need: ['shutter', 'lamp', 'matches', 'matchbook'], done: 'Turn the power back on', intro: 'Your torch follows the pointer. Drag to look around, and shine it on things to find them.', spots: {
      shutter: { t: 'Drive-side shutters', run: async n => { await nar('Closed, and latched from the inside with an iron bar. You put the torch right against the slats. Not a thread of light gets through.'); if (!n) { await me('From the drive, you couldn\'t have seen a bonfire in here.', 'think'); F().shutterTest = 1; } } },
      outside: { t: 'The other window', run: async () => { await nar('Latched as well. Both of the drive-side windows are blind.'); } },
      lamp: { t: 'Desk lamp', run: async n => { await nar('You pull the chain. Nothing happens. For twenty-three minutes this was a brass ornament.'); if (!n) await say('amadi', 'So your killer is standing here blind, with a dead man on the rug and a report he has to find.'); } },
      matches: { t: 'Something on the hearth', run: async n => { if (n) return nar('Three burnt matches, and nothing else.'); await nar('Tiny black curls on the stone. Three burnt matches, each one dropped a step further from the desk.'); await say('amadi', 'The floor was swept at six, and Hallow didn\'t allow matches. My people missed these. I\'ll be having a word.'); F().m1 = 1; if (F().m2) await gain('matchbook'); } },
      matchbook: { t: 'A glint under the desk', run: async n => { if (n) return nar('Bare floorboards now.'); await nar('A green matchbook, with a gold globe. "The Meridian. Members only." Three matches have been torn out.'); await me(F().meridian ? 'Julian Ferris smokes at his club. He told me its name himself.' : 'I\'ve seen that globe. It\'s the pin on Julian Ferris\'s lapel.', 'shock'); F().m2 = 1; if (F().m1) await gain('matchbook'); } },
      terrace: { t: 'Terrace door', run: async () => { await nar('It opens without a sound. Three keys: Hallow, Greta, and his partner.'); } },
    } }); if (!has('matchbook')) await gain('matchbook');
    await ui.sfx('power'); await nar('The lights come back at 10:05. The clock on the desk stays exactly where it is, at 9:42.');
  }
  async function d5board() {
    await ui.scene('office', { time: 'night', cam: 'board' }, 'tense'); ui.cam('board'); await say('amadi', 'All right, Counselor. Walk me through it. If you can convince me, you can convince twelve strangers.');
    let clean = true; const Q = async (q, ok, right, hint) => { while (true) { await say('amadi', q, 'think'); const e = await ui.present(q, false); if (ok.includes(e)) { await me(right, 'stern'); return; } clean = false; await say('amadi', hint, 'neutral'); } };
    await Q('What proves somebody was in that study after the lights went out?', ['matchbook'], 'You only strike a match when the lamp won\'t light. Those matches were struck during the twenty-three minutes.', 'That could have got there any time. What would a person only need in the dark?');
    if (has('otis_lad')) await Q('And what tells you Daniel wasn\'t that person?', ['otis_lad'], 'Otis Brandt saw him running for his tram at the very moment the lamps died. He was already outside.', 'Somebody had eyes on that gate at 9:42. Who?'); else await Q('And what tells you Daniel didn\'t swing the heron?', ['lab', 'daniel_heron'], 'His prints are only on the base. You lift a paperweight that way. You don\'t swing it that way. And the real grip was wiped.', 'Look at how he held it, not whether he did.');
    await Q('Why burn a piece of paper before you run?', ['pigment', 'ledger', 'scrap'], 'Because it proved that lot 88 was a forgery. It was worth more to the killer than the painting was.', 'What was on the paper? You found its twin.');
    if (clean) { F().clean = 1; await say('amadi', 'I hate it when you\'re this good. It means more paperwork.', 'warm'); }
    const w = await pick('So who was in the study during the blackout?', [{ id: 'julian', t: 'Julian Ferris' }, { id: 'clara', t: 'Clara Hallow' }, { id: 'greta', t: 'Greta Pell' }, { id: 'daniel', t: 'Daniel Marsh, after all' }]); F().theory = w;
    await say('amadi', { julian: 'Our own star witness. Harrow is going to have a stroke.', clara: 'She lied about being there, I\'ll give you that. But whose club was on the matchbook?', greta: 'Greta? With a matchbook from a gentlemen\'s club? Sleep on it.', daniel: 'Then who struck the matches? Sleep on it, will you?' }[w], w === 'julian' ? 'smug' : 'worried');
  }
  /* ====================================================================== DAY 6 */
  async function d6court() {
    await ui.day(6, 'Wednesday, 18 November', 'The truth, or a better story'); S.cred = Math.min(5, Math.max(S.cred, 3) + 1); ui.cred(S.cred, 0); await ui.scene('court', { rain: true }, 'court', { place: 'Superior Court, room one' }); await nar('It has started to rain again. Colm Harrow is standing at the back of the room with his arms folded.');
    ui.cam('judge'); show('judge', 'stern'); await say('judge', 'You asked for a day, Ms. Marlowe, and you\'ve had it. How do the People wish to proceed?', 'stern');
    const c = await pick('This decides the case.', [{ id: 'julian', t: '"The People recall Julian Ferris."' }, { id: 'clara', t: '"The People accuse Clara Hallow."' }, { id: 'daniel', t: '"The People stand by the charge against Daniel Marsh."' }]);
    if (c === 'daniel') return hollow(); if (c === 'clara') return wrong();
    F().recall = 1; await say('ines', 'The People recall Julian Ferris. And I ask leave to treat him as a hostile witness.', 'stern'); ui.cam('jury'); show(null); await nar('You can hear the whole room turn around.'); ui.cam('witness'); show('julian', 'cold'); await say('julian', 'I\'m only here to help, as I always have been.', 'warm');
    const taunts = ['Is that meant to frighten me?', 'You\'re reaching, Ms. Marlowe.', 'I sold antiques to people for a living. I know a bluff when I see one.'];
    if (!F().lamp) { const e = await testimony('julian', lampLines(), lampRight, { title: 'What I saw', taunt: taunts, hint: 'Ruth slides you a note: "He says the lamp was LIT."' }); await lampCaught(e); }
    await testimony('julian', [
      { t: 'I was flustered on Monday. Of course the lamp was out. I misspoke.', press: async () => { await me('You called it a beacon.', 'cold'); await say('julian', 'A figure of speech.', 'neutral'); } },
      { t: 'But the fire was burning high. I saw them by firelight, through the window on the drive.', press: async () => { await me('Through the window. The one above the drive.'); await say('julian', 'Yes. The window. How many times must I say it?', 'angry'); } },
      { t: 'Daniel had his arm raised. I\'ll never forget it.', press: async () => { await me('You didn\'t forget it. You just keep changing the light.', 'cold'); await say('julian', 'That is unworthy of you.', 'cold'); } },
    ], (i, e) => ['greta_shutters', 'photo'].includes(e) ? (i === 1 ? true : 'near') : false, { title: 'By firelight', taunt: taunts, hint: 'Ruth murmurs: "Never mind the fire. What was between him and the room?"' });
    await ui.shout('Hold it!', 'ines'); await me('This photograph was taken at 10:31 that night, before anything was moved. Both shutters are closed, and latched from the inside. Greta Pell latched them at nine.', 'stern'); show('julian', 'shock'); await say('julian', 'That can\'t... I was certain...', 'shock'); await me('You saw nothing through that window, Mr. Ferris. Nobody could have. So how do you know what happened in that room?', 'stern'); await cred(1);
    const m = await testimony('julian', [
      { t: 'Very well. I didn\'t see it. I guessed, because I wanted to help you convict him.', press: async () => { await me('You swore an oath to a guess?', 'angry'); await say('julian', 'I was grieving.', 'sad'); } },
      { t: 'I sat in my car for a minute or two, and then I drove home.', press: async () => { if (has('otis_car')) { await me('With your headlights off? A neighbour saw your car go up the drive in the dark.', 'cold'); await say('julian', 'It was raining. Perhaps I forgot them.', 'shifty'); } else await me('In the pitch dark, in a storm. For no reason.', 'cold'); } },
      { t: 'I never set foot in the house that night.', press: async () => { await me('Not one foot. You\'re quite sure.', 'think'); await say('julian', 'On my word of honour.', 'smug'); } },
      { t: 'I hadn\'t been in that study for a month.', press: async () => { await me('And you left nothing behind there?'); await say('julian', 'What could I possibly have left?', 'smug'); } },
    ], (i, e) => e === 'matchbook' ? (i >= 2 ? true : 'near') : e === 'clara_voices' && i === 2 ? 'near' : false, { title: 'I never went inside', taunt: taunts, hint: 'Ruth taps her pocket, and mimes lighting a cigarette.' });
    await ui.shout('Hold it!', 'ines'); await me('This was under the desk. The Meridian, members only. You\'re wearing the club\'s pin.', 'stern'); show('julian', 'shifty'); await say('julian', 'Edmund could have borrowed it. Any time. Months ago.', 'shifty'); await me('Greta Pell swept that floor at six o\'clock. And there were three burnt matches on the hearth. Who strikes a match in a room with four lamps, Mr. Ferris? Somebody whose lamps don\'t work.', 'stern'); ui.cam('jury'); show(null); await nar('One of the jurors has put a hand over her mouth.'); ui.cam('witness'); show('julian', 'angry'); await cred(1);
    await testimony('julian', [
      { t: 'All right! I went in. He was already dead.', press: async () => { await me('And you told nobody. You told us you\'d seen Daniel do it.', 'angry'); await say('julian', 'I panicked.', 'worried'); } },
      { t: 'I struck a match, I saw him lying there, and I lost my nerve.', press: async () => { await me('Three matches. That\'s a long time to look at a dead friend.', 'cold'); await say('julian', 'I was in shock!', 'angry'); } },
      { t: 'We were partners for eleven years. We never had a cross word.', press: async () => { await me('Never?'); await say('julian', 'Never once.', 'cold'); } },
      { t: 'I had no reason on this earth to hurt him.', press: async () => { await me('No reason at all.', 'think'); await say('julian', 'None. Look in the firm\'s books, if you like.', 'smug'); } },
    ], (i, e) => ['pigment', 'ledger', 'scrap'].includes(e) ? (i >= 2 ? true : 'near') : e === 'clara_voices' ? (i === 2 ? true : 'near') : false, { title: 'He was already dead', taunt: taunts, tex: 'angry', hint: 'Ruth writes one word on her pad and underlines it: "WHY?"' });
    await ui.shout('Hold it!', 'ines'); await me('Lots 61, 74, 88 and 93. You took each one home overnight and brought back a copy. Daniel Marsh worked it out, and on Thursday night he put the proof in Edmund Hallow\'s hands.', 'stern'); await me('You came to get that report. You burned it in his fireplace by matchlight. But Daniel had kept a carbon.', 'stern'); show('julian', 'angry'); await say('julian', 'You can prove I\'m a thief. You cannot prove I killed him. He was dead when I came in!', 'angry'); ui.music('reveal');
    const proofs = ['clara_voices', 'julian_slip'].filter(has); F().full = 0;
    if (proofs.length) {
      let tries = 0; while (true) { const e = await ui.present('Prove that Edmund was alive when Julian walked in, or that Julian struck the blow', false); if (e === 'clara_voices' || e === 'julian_slip') { F().full = 1; await ui.shout('One last thing!', 'ines'); if (e === 'clara_voices') await claraProof(); else await slipProof(); break; } tries++; await say('julian', 'Is that all? You have nothing.', 'smug'); await cred(-1); if (tries === 1) await say('amadi', 'Ruth leans in. "Not an object this time. Something somebody SAID."', 'think'); }
      await ui.shake(); show('julian', 'angry'); await say('julian', 'Eleven years I smiled at that man\'s dinner table! He was going to ring the police. He turned his back on me to pick up the telephone. In the dark. As if I were nobody!', 'angry'); show('julian', 'cold'); await nar('Nobody in the room makes a sound. Julian Ferris straightens his cuffs, and finds that his hands won\'t do it.');
    } else { await nar('You look through your notes for one more thing. Something somebody heard. Something somebody let slip. It isn\'t there.'); await me('Perhaps not today. But a jury will hear about the wiped heron, the burnt report, and every word you just swore to.', 'stern'); show('julian', 'cold'); await say('julian', 'I look forward to it.', 'cold'); }
    ui.cam('judge'); show('judge', 'stern'); await say('judge', 'Bailiff, Mr. Ferris is not to leave this building. Ms. Marlowe, I believe you have a motion.', 'stern');
    ui.cam('people'); show('ines', 'neutral'); await me('The People move to dismiss every charge against Daniel Marsh. We were wrong, Your Honour. I\'d like the record to say so.', 'neutral'); if (F().opening === 'cert') await me('On Monday I told this jury I had no doubt. I should have.', 'sad');
    ui.cam('judge'); show('judge', 'warm'); await say('judge', 'So ordered. Mr. Marsh, you are free to go.', 'warm'); await ui.sfx('gavel'); await justice();
  }
  async function claraProof() { await me('Clara Hallow was upstairs. After the lights went out, she heard her father\'s voice. Alive. He said, "Eleven years you\'ve had your hand in my pocket."', 'stern'); await me('Daniel Marsh had worked there for two years. How long were you his partner, Mr. Ferris?', 'stern'); await say('julian', '...', 'shock'); if (has('julian_slip')) await me('And on Saturday you told me how he died. The bronze heron, held by the neck. We had never released that. And the neck is the part you wiped.', 'stern'); }
  async function slipProof() { await me('On Saturday you told me it was barbaric, to take that bronze heron by the neck. We never told anyone the weapon, Mr. Ferris. Not the papers, and not you.', 'stern'); await me('And only the lab and the killer knew it was held by the neck, because the killer wiped it.', 'stern'); await say('julian', '...', 'shock'); if (has('clara_voices')) await me('And Clara Hallow heard her father alive, in the dark, speaking to a man who had robbed him for eleven years.', 'stern'); }
  /* ====================================================================== ENDINGS */
  const score = () => { let r = 0, n = 0; for (const id of S.st) if (S.mark[id]) { n++; if ((S.mark[id] === 'believe') === ST[id][2]) r++; } return { right: r, marked: n, ev: S.ev.length, evAll: Object.keys(EV).length, st: S.st.length, stAll: Object.keys(ST).length, cred: S.cred }; };
  async function justice() {
    await ui.scene('harbour', {}, 'warm', { place: 'The harbour, that evening' }); show('daniel', 'warm'); await say('daniel', S.trust.daniel >= 4 ? 'You asked me when I\'d last eaten. That was when I thought, maybe she\'ll actually look.' : 'I hated you, you know. Until about eleven o\'clock this morning.', 'warm'); await say('daniel', 'Miss Hallow wants the workshop reopened. She says I\'m to find every fake in the building. She wasn\'t nice about it.', 'smile'); show('amadi', 'warm'); await say('amadi', F().full ? 'Ferris signed a full confession at four. Harrow is telling the papers it was his idea.' : 'The fraud will hold Ferris. The murder charge will be a longer fight. He\'s hired somebody expensive.', F().full ? 'smug' : 'neutral');
    await me(F().full ? 'Let him. We know what was true.' : 'Then we\'ll be ready. We have time now.', 'warm'); await nar('Across the water, one by one, the lamps come on along the hill.');
    await ui.end(F().full ? { id: 'daylight', title: 'Daylight', text: 'You cleared an innocent man and caught a guilty one, by taking apart your own best witness.', good: true } : { id: 'halflight', title: 'Half-light', text: 'Daniel is free, and Julian Ferris is behind bars for fraud. But the murder charge still hangs on one missing proof. Somebody heard something that night, and somebody said too much.', good: true }, score());
  }
  async function hollow() {
    ui.music('dark'); await ui.scene('court', { eve: true }, 'dark', { place: 'Superior Court' }); ui.cam('jury'); await nar('The jury is out for fifty minutes.'); ui.cam('judge'); show('judge', 'sad'); await say('judge', 'On the charge of murder, the jury finds the defendant, Daniel Marsh, guilty.', 'sad'); await ui.sfx('gavel'); ui.cam('defence'); show('daniel', 'cry'); await say('daniel', 'I didn\'t do it. I told you. I told you all.', 'cry'); show(null); await nar('Harrow shakes your hand. Julian Ferris sends flowers to your office, with a card from the Meridian club.'); await nar('In the spring, a museum in another city finds titanium white in a painting from 1780. The seller\'s initials are J.F.');
    await ui.end({ id: 'hollow', title: 'A conviction', text: 'You won. The man who killed Edmund Hallow was on your side of the courtroom, and an innocent man went to prison for him.', good: false }, score());
  }
  async function wrong() {
    ui.cam('people'); show('ines', 'stern'); await me('The People accuse Clara Hallow. She was in the house, she lied about it, and she inherits everything.', 'stern'); ui.cam('witness'); show('clara', 'cold'); await say('clara', 'I also have small hands, Ms. Marlowe, and that thing weighs eleven pounds. And I have never been inside a gentlemen\'s club in my life.', 'cold'); ui.cam('defence'); show('crane', 'sad'); await say('crane', 'Your Honour, the People have now accused two people of one murder. I move to dismiss.', 'sad'); ui.cam('judge'); show('judge', 'stern'); await say('judge', 'Granted. I expected better of you, Ms. Marlowe.', 'stern'); await ui.sfx('gavel'); show(null); await nar('Daniel goes home. So does Julian Ferris, by way of the airport.');
    await ui.end({ id: 'wrong', title: 'The wrong name', text: 'Clara was cold, rude and guilty of one lie. You mistook an unpleasant witness for a murderer, and the real one is on a plane.', good: false }, score());
  }
  async function removed() { ui.cam('judge'); show('judge', 'stern'); await say('judge', 'That is enough, Ms. Marlowe. I am declaring a mistrial. Mr. Harrow, find this court another prosecutor.', 'stern'); await ui.sfx('gavel'); await ui.end({ id: 'removed', title: 'Taken off the case', text: 'You lost the judge\'s confidence. Objections and exhibits only count when they are aimed at something.', good: false, retry: true }, score()); }

  const CH = [[1, 'The office', d1office], [1, 'The study', d1study], [1, 'The kitchen', d1greta], [2, 'The accused', d2daniel], [2, 'The star witness', d2julian], [2, 'One lead', d2night], [3, 'The neighbour', d3otis], [3, 'The daughter', d3clara], [3, 'The workshop', d3workshop], [4, 'Opening statements', d4open], [4, 'Greta Pell testifies', d4greta], [4, 'Julian Ferris testifies', d4julian], [5, 'In the dark', d5dark], [5, 'The case board', d5board], [6, 'The last day', d6court]];
  async function run(u, state) {
    ui = u; S = state || fresh();
    try { while (S.ch < CH.length) { u.save(S); await CH[S.ch][2](); if (u.ended && u.ended()) return; S.ch++; } } catch (e) { if (!(e instanceof Halt)) throw e; }
  }
  return { run, fresh, EV, ST, PEOPLE, CH, NAMES, evName, get state() { return S; } };
})();
if (typeof module !== 'undefined') module.exports = Story;
