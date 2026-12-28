// Verbal ability questions, written by hand and checked by the test suite for
// shape (four different options, one marked answer, an explanation).

const list = [];
const [E, M, H] = ["Easy", "Medium", "Hard"];

// ------------------------------------------------ Synonyms and Antonyms
// [level, part of speech, word, synonym, antonym, meaning, example]
// Every row has its own meaning, so other rows are safe wrong options.
const WORDS = [
    [E, "adj", "Rapid", "Fast", "Slow", "happening quickly", "There was a rapid rise in online payments."],
    [E, "adj", "Ancient", "Old", "Modern", "belonging to the distant past", "They visited an ancient temple."],
    [E, "adj", "Brave", "Courageous", "Cowardly", "ready to face danger", "The brave firefighter saved the child."],
    [E, "adj", "Generous", "Charitable", "Selfish", "happy to give more than is expected", "A generous donor paid the fees."],
    [E, "adj", "Accurate", "Precise", "Wrong", "correct in every detail", "Please give accurate figures."],
    [E, "adj", "Silent", "Quiet", "Noisy", "making no sound", "The hall was silent during the exam."],
    [E, "adj", "Humble", "Modest", "Proud", "not thinking you are better than others", "She stayed humble after winning."],
    [E, "adj", "Huge", "Enormous", "Tiny", "very large", "The project was a huge success."],
    [E, "verb", "Begin", "Start", "Finish", "to do the first part of something", "We begin work at nine."],
    [E, "verb", "Assist", "Help", "Hinder", "to make a task easier for someone", "The mentor will assist new students."],
    [E, "verb", "Conceal", "Hide", "Reveal", "to keep something from being seen", "He tried to conceal his mistake."],
    [E, "verb", "Permit", "Allow", "Forbid", "to let someone do something", "The rules permit calculators."],
    [E, "verb", "Expand", "Enlarge", "Shrink", "to become or make bigger", "The company plans to expand its office."],
    [E, "verb", "Praise", "Compliment", "Criticise", "to say that something is good", "Teachers praise honest effort."],
    [M, "adj", "Diligent", "Hardworking", "Lazy", "giving steady, careful effort", "A diligent student revises every day."],
    [M, "adj", "Candid", "Frank", "Evasive", "honest and direct in speech", "He gave candid feedback on the design."],
    [M, "adj", "Frugal", "Thrifty", "Wasteful", "careful in spending money", "Frugal habits helped them save."],
    [M, "adj", "Scarce", "Rare", "Plentiful", "not enough to meet the need", "Water is scarce in summer."],
    [M, "adj", "Hostile", "Unfriendly", "Welcoming", "showing dislike or opposition", "The team faced a hostile crowd."],
    [M, "adj", "Obsolete", "Outdated", "Current", "no longer in use because something newer exists", "Floppy disks are obsolete."],
    [M, "adj", "Transparent", "See-through", "Opaque", "letting light pass so that things behind are visible", "The box has a transparent lid."],
    [M, "adj", "Reluctant", "Unwilling", "Eager", "not wanting to do something", "She was reluctant to speak on stage."],
    [M, "verb", "Mitigate", "Lessen", "Worsen", "to make something less severe", "Backups mitigate the risk of data loss."],
    [M, "verb", "Commence", "Launch", "Conclude", "to set something going, in formal use", "The ceremony will commence at noon."],
    [M, "verb", "Condemn", "Denounce", "Applaud", "to say strongly that something is wrong", "Leaders condemn violence."],
    [M, "verb", "Hasten", "Hurry", "Delay", "to make something happen sooner", "Rest will hasten your recovery."],
    [M, "verb", "Verify", "Confirm", "Disprove", "to check that something is true", "Verify your email address first."],
    [M, "verb", "Dwindle", "Decrease", "Multiply", "to become gradually fewer", "Our supplies began to dwindle."],
    [H, "adj", "Ephemeral", "Short-lived", "Permanent", "lasting for a very short time", "Fame can be ephemeral."],
    [H, "adj", "Meticulous", "Painstaking", "Careless", "extremely careful about small details", "She keeps meticulous lab records."],
    [H, "adj", "Verbose", "Wordy", "Concise", "using more words than needed", "The report was verbose."],
    [H, "adj", "Benevolent", "Kindly", "Malicious", "wishing to do good to others", "A benevolent trust runs the school."],
    [H, "adj", "Taciturn", "Reserved", "Talkative", "speaking very little by habit", "The taciturn guard only nodded."],
    [H, "adj", "Lucid", "Clear", "Confusing", "easy to understand", "He gave a lucid explanation of recursion."],
    [H, "adj", "Affluent", "Wealthy", "Poor", "having a lot of money", "They live in an affluent area."],
    [H, "adj", "Obstinate", "Stubborn", "Flexible", "refusing to change your mind", "He was too obstinate to accept advice."],
    [H, "verb", "Exacerbate", "Aggravate", "Alleviate", "to make a problem worse", "Shouting will only exacerbate the conflict."],
    [H, "verb", "Corroborate", "Support", "Contradict", "to give evidence that backs a claim", "The logs corroborate her account."],
    [H, "verb", "Relinquish", "Surrender", "Retain", "to give up control or possession", "He had to relinquish his post."],
    [H, "verb", "Emulate", "Imitate", "Originate", "to copy someone you admire", "Juniors often emulate their seniors."],
    [H, "verb", "Placate", "Pacify", "Enrage", "to make someone less angry", "The manager tried to placate the customer."],
    [H, "verb", "Curtail", "Restrict", "Extend", "to cut something short or limit it", "The firm had to curtail travel."],
];
for (const [level, part, word, synonym, antonym, meaning, example] of WORDS) {
    for (const opposite of [false, true]) {
        list.push({
            topic: "Synonyms and Antonyms", difficulty: level, type: "Conceptual",
            make: (r) => {
                const answer = opposite ? antonym : synonym;
                const trap = opposite ? synonym : antonym;
                const others = r.shuffle(WORDS.filter((row) => row[1] === part && row[2] !== word && !CLOSE.some((set) => set.includes(row[2]) && set.includes(word))));
                return {
                    q: `Choose the word that is ${opposite ? "opposite" : "closest"} in meaning to "${word}".`, calc: "", a: answer,
                    w: [trap, others[0][3], others[1][4]],
                    e: [`"${word}" means ${meaning}.`, `Example: ${example}`, `"${answer}" is ${opposite ? "the opposite" : "the closest in meaning"}, while "${trap}" is ${opposite ? "a word with a similar meaning" : "its opposite"}.`],
                };
            },
        });
    }
}
// Words whose meanings overlap never appear as each other's wrong options.
const CLOSE = [["Begin", "Commence", "Expand", "Curtail", "Dwindle", "Emulate", "Hasten"], ["Praise", "Condemn"], ["Mitigate", "Exacerbate", "Placate", "Dwindle", "Expand", "Curtail", "Assist"], ["Verify", "Corroborate"], ["Permit", "Curtail", "Assist"], ["Accurate", "Meticulous", "Diligent", "Lucid"], ["Silent", "Taciturn", "Candid", "Humble", "Reluctant"], ["Generous", "Benevolent", "Hostile"], ["Generous", "Frugal", "Affluent"], ["Ancient", "Obsolete"], ["Conceal", "Relinquish"], ["Huge", "Scarce"], ["Lucid", "Transparent", "Verbose"], ["Obstinate", "Reluctant"], ["Rapid", "Ephemeral"]];

// ---------------------------------------------------- Sentence Correction
// [level, correct sentence, three incorrect sentences, rule]
const SENTENCES = [
    [E, "She doesn't like coffee.", ["She don't like coffee.", "She doesn't likes coffee.", "She not like coffee."], "With he, she or it, use \"doesn't\" followed by the base verb."],
    [E, "The list of items is on the desk.", ["The list of items are on the desk.", "The list of items were on the desk.", "The list of items have been on the desk."], "The subject is \"list\", which is singular, so the verb is \"is\"."],
    [E, "He has lived here since 2019.", ["He has lived here from 2019.", "He is living here since 2019.", "He lives here since 2019."], "Use the present perfect with \"since\" for something that started in the past and still continues."],
    [E, "There were fewer students today.", ["There were less students today.", "There was fewer students today.", "There were lesser students today."], "Use \"fewer\" for things you can count and \"less\" for things you can't."],
    [E, "I met her yesterday.", ["I have met her yesterday.", "I meet her yesterday.", "I had meet her yesterday."], "Use the simple past with a finished time such as \"yesterday\"."],
    [E, "Each of the boys has a laptop.", ["Each of the boys have a laptop.", "Each of the boys are having a laptop.", "Each of the boy has a laptop."], "\"Each\" is singular, so it takes \"has\", and \"of the\" is followed by a plural noun."],
    [E, "He is good at mathematics.", ["He is good in mathematics.", "He is good on mathematics.", "He is well at mathematics."], "The correct phrase is \"good at\" a subject or skill."],
    [E, "She is taller than her brother.", ["She is more taller than her brother.", "She is taller then her brother.", "She is tallest than her brother."], "Use one comparative form (\"taller\") with \"than\"."],
    [E, "An honest person tells the truth.", ["A honest person tells the truth.", "An honest person tell the truth.", "A honest person tell the truth."], "Use \"an\" before a vowel sound: the \"h\" in \"honest\" is silent."],
    [E, "Neither answer is correct.", ["Neither answer are correct.", "Neither answers is correct.", "Neither answers are correct."], "\"Neither\" is followed by a singular noun and a singular verb."],
    [M, "If I were you, I would accept the offer.", ["If I was you, I will accept the offer.", "If I were you, I will accept the offer.", "If I am you, I would accept the offer."], "For an unreal situation, use \"were\" in the if-part and \"would\" in the main part."],
    [M, "He asked me where I lived.", ["He asked me where did I live.", "He asked me where do I live.", "He asked me that where I lived."], "In reported questions, use normal word order with no \"did\"."],
    [M, "Neither the manager nor the employees were informed.", ["Neither the manager nor the employees was informed.", "Neither the manager or the employees were informed.", "Neither the manager nor the employees is informed."], "With \"neither ... nor\", the verb agrees with the nearer subject, \"employees\"."],
    [M, "She has been working here for five years.", ["She is working here for five years.", "She has been working here since five years.", "She was been working here for five years."], "Use the present perfect continuous with \"for\" and a length of time."],
    [M, "The news about the merger was surprising.", ["The news about the merger were surprising.", "The news about the merger have been surprising.", "The news about the merger are surprising."], "\"News\" looks plural but is always singular."],
    [M, "Scarcely had we left when it began to rain.", ["Scarcely we had left when it began to rain.", "Scarcely had we left than it began to rain.", "Scarcely did we left when it began to rain."], "After \"scarcely\" at the start, invert the verb and use \"when\"."],
    [M, "He prefers tea to coffee.", ["He prefers tea than coffee.", "He prefers tea over than coffee.", "He more prefers tea to coffee."], "\"Prefer\" is followed by \"to\", not \"than\"."],
    [M, "One of my friends works at a bank.", ["One of my friends work at a bank.", "One of my friend works at a bank.", "One of my friend work at a bank."], "\"One of\" takes a plural noun, but the verb agrees with \"one\"."],
    [M, "The manager and I are attending the meeting.", ["The manager and me are attending the meeting.", "The manager and myself is attending the meeting.", "Me and the manager is attending the meeting."], "Use the subject form \"I\", and a plural verb for two people."],
    [M, "We discussed the plan in detail.", ["We discussed about the plan in detail.", "We discussed on the plan in detail.", "We were discuss the plan in detail."], "\"Discuss\" takes a direct object, with no \"about\" or \"on\"."],
    [H, "Had he studied harder, he would have passed.", ["Had he studied harder, he would pass yesterday.", "If he would have studied harder, he would have passed.", "Had he study harder, he would have passed."], "For an unreal past: \"had\" + past participle, then \"would have\" + past participle."],
    [H, "Walking down the street, I saw an old friend.", ["Walking down the street, an old friend was seen by me.", "Walking down the street, an old friend appeared before me.", "Walking down the street, there was an old friend."], "The person who is walking must be the subject right after the comma."],
    [H, "She not only sings but also plays the piano.", ["She not only sings but also playing the piano.", "Not only she sings but also plays the piano.", "She not only sings but also to play the piano."], "The parts after \"not only\" and \"but also\" must have the same form."],
    [H, "The committee has submitted its report.", ["The committee has submitted it's report.", "The committee have submitted its' report.", "The committee has submit its report."], "\"Its\" shows possession. \"It's\" means \"it is\"."],
    [H, "No sooner had the bell rung than the students left.", ["No sooner had the bell rung when the students left.", "No sooner the bell had rung than the students left.", "No sooner did the bell rung than the students left."], "\"No sooner\" needs an inverted verb and is paired with \"than\"."],
    [H, "The number of applicants has increased this year.", ["The number of applicants have increased this year.", "A number of applicants has increased this year.", "The number of applicant has increased this year."], "\"The number of\" is singular. \"A number of\" means many and is plural."],
    [H, "I suggest that he see a doctor.", ["I suggest that he sees to a doctor.", "I suggest him to see a doctor.", "I suggest that he to see a doctor."], "After \"suggest that\", use the base form of the verb for every person."],
    [H, "He is one of those people who never give up.", ["He is one of those people who never gives up.", "He is one of those people which never give up.", "He is one of those person who never gives up."], "\"Who\" refers to \"people\", which is plural, so the verb is \"give\"."],
    [H, "The quality of the images is poor.", ["The quality of the images are poor.", "The quality of the images were poor.", "The qualities of the images is poor."], "The subject is \"quality\", not \"images\", so the verb is singular."],
    [H, "By next June, she will have completed her degree.", ["By next June, she will complete her degree already.", "By next June, she would have completed her degree.", "By next June, she will has completed her degree."], "Use the future perfect for something finished before a future time."],
];
for (const [level, right, wrong, rule] of SENTENCES) {
    list.push({ topic: "Sentence Correction", difficulty: level, type: "Conceptual", key: right,
        make: () => ({ q: "Which of these sentences is grammatically correct?", calc: "", a: right, w: wrong, e: [rule, `Correct sentence: ${right}`] }) });
}

// --------------------------------------------------- Reading Comprehension
const PASSAGES = [
    [E, "Riya started a small library in her village with twenty old books. In the first month, only four children came. She began reading stories aloud every Sunday, and soon more than fifty children were visiting each week. A local shopkeeper noticed this and gave two shelves and a hundred new books.", [
        ["How many books did the library have when it started?", "Twenty", ["Four", "Fifty", "A hundred"], "The first sentence says she started with twenty old books."],
        ["What made more children visit the library?", "Riya read stories aloud every Sunday", ["The library moved to a bigger building", "The shopkeeper paid the children", "The school made visits compulsory"], "The number of visitors grew after she began reading stories aloud every Sunday."],
        ["What did the shopkeeper give?", "Shelves and new books", ["Money for a teacher", "Tables and chairs", "A new building"], "The last sentence says the shopkeeper gave two shelves and a hundred new books."],
        ["Which word best describes Riya?", "Determined", ["Careless", "Greedy", "Impatient"], "She kept going after a slow start and found a way to attract more children."]]],
    [E, "Many offices now let people work from home for part of the week. Workers save travelling time and can arrange their day more freely. However, some of them miss talking to their teammates. To solve this, several companies ask everyone to come to the office on the same two days.", [
        ["What is one advantage of working from home, according to the passage?", "People save travelling time", ["People earn more money", "People get longer holidays", "People need fewer skills"], "The passage says workers save travelling time."],
        ["What problem do some workers have?", "They miss talking to their teammates", ["They can't use computers", "They have to travel more", "They have to work at night"], "The third sentence states this problem directly."],
        ["How do several companies solve the problem?", "Everyone comes to the office on the same two days", ["They close their offices", "They hire more managers", "They stop people working from home"], "The last sentence describes this solution."],
        ["What does \"arrange\" mean in this passage?", "Plan", ["Cancel", "Forget", "Decorate"], "Workers can plan their day more freely."]]],
    [M, "Honeybees tell each other where food is by dancing. When a bee finds flowers far from the hive, it returns and moves in a figure of eight, shaking its body in the middle part. The direction of the shaking part shows the direction of the food compared with the sun, and the length of the shake shows how far away it is. Bees watching the dance can then fly straight to the flowers.", [
        ["What does the length of the shake show?", "How far away the food is", ["How much food there is", "What colour the flowers are", "How many bees are needed"], "The passage links the length of the shake to distance."],
        ["What is used as the reference point for direction?", "The sun", ["The hive's entrance", "The wind", "The tallest tree"], "The direction is shown compared with the sun."],
        ["What is the main idea of the passage?", "Bees use a dance to share the location of food", ["Bees dance to keep warm", "Bees can't find food alone", "Flowers attract bees by moving"], "Every sentence explains how the dance gives the location of food."],
        ["What can be inferred about bees that watch the dance?", "They can understand the information in it", ["They always ignore it", "They are too young to fly", "They found the same flowers earlier"], "They fly straight to the flowers after watching, so they must understand the dance."]]],
    [M, "A city replaced its old street lights with LED lamps that become dimmer when nobody is nearby. Electricity use for street lighting fell by almost half in one year. Some residents were worried that darker streets would be less safe, but police records showed no rise in crime. The city now plans to spend the money it saved on repairing footpaths.", [
        ["Why did some residents object to the new lights?", "They feared the streets would be less safe", ["They thought the lamps were ugly", "They had to pay more tax", "They wanted wider roads"], "They were worried that darker streets would be less safe."],
        ["What do the police records suggest?", "The change did not increase crime", ["Crime doubled in a year", "Fewer people reported crime", "Police stopped working at night"], "The records showed no rise in crime."],
        ["How will the city use the savings?", "To repair footpaths", ["To buy more LED lamps", "To hire more police", "To build new parks"], "The last sentence says this."],
        ["About how much did electricity use for street lighting fall?", "By nearly 50%", ["By nearly 10%", "By nearly 25%", "By nearly 90%"], "\"Almost half\" means nearly 50%."]]],
    [H, "We often assume that more choice makes people happier. In one well-known kind of study, shoppers offered a large number of jams were more likely to stop and look, yet less likely to buy, than shoppers offered only a few. One explanation is that comparing many options takes effort, and the fear of choosing badly makes people put off the decision. Later studies have not always found the same effect, which suggests that it depends on how well people already know what they want.", [
        ["What is the main point of the passage?", "More choice can sometimes make deciding harder", ["Shops should sell only one kind of jam", "People never enjoy having choices", "Large displays always increase sales"], "The passage questions the idea that more choice is always better."],
        ["Why does the author mention later studies?", "To show that the effect isn't always found", ["To prove that the first study was invented", "To explain how jam is made", "To show that shoppers prefer large displays"], "Those studies \"have not always found the same effect\"."],
        ["What can be inferred about shoppers who know exactly what they want?", "A large choice is less likely to stop them from buying", ["They never compare products", "They always buy the cheapest item", "They avoid shops with large displays"], "The effect depends on how well people already know what they want."],
        ["What does \"put off\" mean in this passage?", "Delay", ["Dislike", "Remove", "Repeat"], "People delay the decision because they fear choosing badly."]]],
    [H, "Automation is usually described as a threat to jobs, but its history is more complicated. When cash machines spread, many expected bank clerks to disappear. Instead, branches became cheaper to run, banks opened more of them, and clerks spent more time advising customers. The number of clerks did not fall for many years. This doesn't mean that every technology will follow the same pattern. It does show that a machine which replaces a task doesn't necessarily replace the person who performs it.", [
        ["What happened after cash machines spread, according to the passage?", "Banks opened more branches", ["All clerks lost their jobs at once", "Banks stopped giving advice", "Branches became more expensive to run"], "Branches became cheaper to run, so banks opened more of them."],
        ["What difference does the author stress?", "Replacing a task and replacing a worker", ["Banks and shops", "Old customers and new customers", "Cheap machines and expensive machines"], "The last sentence makes this difference clear."],
        ["Which statement would the author most likely agree with?", "The effect of a new technology on jobs is hard to predict", ["Automation always creates more jobs", "Banks should remove cash machines", "Clerks should refuse to use machines"], "The author says not every technology will follow the same pattern."],
        ["What is the author's tone?", "Balanced", ["Angry", "Humorous", "Fearful"], "The author gives evidence and then warns against assuming too much from it."]]],
];
for (const [level, passage, questions] of PASSAGES) {
    for (const [question, right, wrong, why] of questions) {
        list.push({ topic: "Reading Comprehension", difficulty: level, type: "Data interpretation", key: `${passage.slice(0, 30)}|${question}`,
            make: () => ({ q: `Read the passage and answer the question.\n\n${passage}\n\n${question}`, calc: "", a: right, w: wrong, e: [why, `The answer is: ${right}.`] }) });
    }
}

module.exports = { list, WORDS };
