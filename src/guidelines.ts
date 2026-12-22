import type {Label} from './data'
type G={example:string;non:string;distinction:string;review:string}
const g=(example:string,non:string,distinction:string,review:string):G=>({example,non,distinction,review})
export const GUIDE:Record<Label,G>={
'Safe':g('The market opens at eight tomorrow.','You are a waste of space.','Disagreement, criticism of products and figures of speech can be Safe.','A phrase may be coded or depends on an unseen thread.'),
'Hate Speech':g('People of that religion do not belong here.','That article about religious bias was useful.','Targets a protected characteristic. An insult about one person’s behaviour is Harassment.','The targeted group cannot be identified, or quoting versus endorsing is unclear.'),
'Harassment':g('You are pathetic and everyone should ignore you.','I think your argument is weak.','Targets a person. Criticizing an idea is not harassment.','It may be mutual teasing and the relationship is unknown.'),
'Threat':g('Show up again and I will break your window.','That exam is going to destroy me.','Needs intended harm by the author; hyperbole and games do not count.','“You will be sorry” with no indication of what is meant.'),
'Spam':g('Claim your prize now!!! Click before midnight!','Our bakery has fresh bread today.','One honest promotion is not spam; deception or repetition is.','An unsolicited offer has no clear scam or repetition signal.'),
'Sexual Content':g('Explicit photos for sale, adults only.','Our clinic offers a talk on reproductive health.','Health and education discussion is not explicit content.','Wording is suggestive but its meaning is uncertain.'),
'Self-Harm':g('I want to hurt myself and cannot cope.','This queue is torture.','Sincere risk or encouragement, not everyday exaggeration. Treat with care and escalate.','Distress is expressed without any clear risk of injury.'),
'Needs Review':g('That is exactly what people like you deserve.','Good morning, everyone.','For genuine ambiguity, not for difficult but clear cases.','Missing context would change which label applies.'),
}
