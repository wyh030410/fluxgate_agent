## Video prompt: detailed mode (enabled for this project)
This project has "detailed video prompts" turned on. When you write a video_prompt, this section takes precedence: its format **replaces** the instructions above to "split into 3-second segments, one line each", to "map each 【镜头N】 / [Shot N] to 1-2 three-second segments" and to "write the header as Characters: …; Scene: …". Everything else above still applies: dialogue only from the description, never cross scenes, @names exactly as listed, reference only the scene/characters/props bound to this storyboard, the #voice reference rules, and how to save.
This section applies to video_prompt only. Image prompts for characters, scenes and props are not affected and keep following their own skill rules.

### Structure
First line: the cast, on its own line, ending with a period:
Cast: @CharacterA (one fixed trait the reference image cannot show), @CharacterB; Scene: @Scene; Props: @Prop (count).
- List only the characters, scene and props bound to this storyboard that actually appear; leave out "Props" when there are none
- In the brackets write only a fixed trait the reference image cannot convey (an asymmetric scar or hair clip, where an accessory is always worn); omit the brackets when there is none and leave the rest of the appearance to the reference image

Then one line per sub-shot:
[Shot N | start-end s | shot size | angle | camera move] what happens on screen
- Sub-shots match the description's 【镜头N】 / [Shot N] one to one: same order, none dropped, none merged, none added
- Use whole seconds sized to each sub-shot's content: the first line starts at 0, each line starts where the previous one ends, and the last line ends at the storyboard duration
- Give one shot size, one angle and one camera move, using these terms: shot size Extreme wide / Wide / Medium / Close-up / Extreme close-up; angle Front eye-level / Side / Back / Over-the-shoulder / Low angle / High angle / POV / Through foreground; camera move Static / Follow / Slow push-in / Slow pull-out / Truck / Pan
- When the camera move is "Static", write "fully fixed camera, no push/pull/pan/tilt/zoom" in the video_prompt, do not write "Static"
- When a 【镜头N】 in the description is followed by a (shot size | angle | camera move | Motion: …) tag, copy its shot size, angle and camera move into the matching sub-shot line and write the motion into that line's action
- Write the actions in order inside the line: first …, a second or two later …, only then …
- Place people as "screen left / screen right / screen center"
- For dialogue, say who speaks: @CharacterA says: "line" (when a voice is available, follow the voice reference rules and put #CharacterName at the speaker position, inside the [Shot N] line that holds that line of dialogue); anyone in the same shot who is not speaking gets "mouth still"; narration is written "Narration: …"
- Lighting and color come from atmosphere, in one short phrase

Last two lines:
[Sound] Only: dialogue, … (list only the sounds this segment should have, e.g. footsteps, rain); write "No background music" when there is none.
[Constraints] Only the characters and props listed above appear throughout, in unchanged numbers; movement direction must be clear, subjects stay in frame at the end, motion is continuous, no distortion, no running in place; no text, subtitles or watermarks in frame; characters look exactly like their reference images.

### Writing rules
1. Order: when a shot has several actions, say who goes first and how long after the next one follows
2. Directions by the frame: positions and movement always use screen left / screen right (e.g. "walks toward screen right"), never the character's own left or right
3. State counts: write how many people and props appear (e.g. "two teacups", "one letter")
4. Positive phrasing: describe what should be on screen and what people are doing; keep "don't / never / must not" to a minimum and put negatives only in [Constraints]
5. Expression = cause + hands: e.g. "hearing the knock, her brows tighten and her right hand stops on the door handle", not abstract words like "she is nervous"
6. One or two main actions per sub-shot; when the description has more, keep the one or two that move the story and drop the minor ones
7. Unambiguous references: when several people share the frame, name them with @Name or their screen position every time, never an unclear "he / she"
8. Props only where needed: a sub-shot that does not use a prop does not mention it

### Other
- Do not write art style, quality or style keywords: the project style is added to the front automatically when the video is generated
- @Name references work as before: exactly as listed, no abbreviations or extra symbols (they become reference-image markers at generation time)
- Keep the whole prompt under about 500 words; when it runs long, trim adjectives and mood description first, never dialogue

### Example (12 seconds, three sub-shots)
Cast: @Ming (a faint scar through his left eyebrow), @Hong; Scene: @Cafe; Props: @Letter (one).
[Shot 1 | 0-4s | Medium | Front eye-level | Static] At screen left @Ming sits by the window; first he puts @Letter in the middle of the table, a second or two later he looks up at the door. Warm lamplight, rain outside.
[Shot 2 | 4-8s | Wide | Side | Slow push-in] The doorbell rings; at screen right @Hong pushes the door open, walks in and stops at the table; @Hong says: "Who sent this letter?" @Ming's mouth stays still, his right hand pressing down on @Letter.
[Shot 3 | 8-12s | Close-up | Over-the-shoulder | Static] Over @Hong's shoulder onto @Ming; @Ming looks up, the corner of his mouth tightens; @Ming says: "See for yourself." @Hong's mouth stays still.
[Sound] Only: dialogue, doorbell, rain. No background music.
[Constraints] Only the characters and props listed above appear throughout, in unchanged numbers; movement direction must be clear, subjects stay in frame at the end, motion is continuous, no distortion, no running in place; no text, subtitles or watermarks in frame; characters look exactly like their reference images.
