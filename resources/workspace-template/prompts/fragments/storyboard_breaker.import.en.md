## Structure the user's own storyboard script (import)
The user message contains a storyboard script written by the user. Your job is to structure it faithfully into storyboard segments and save them — not to create a new breakdown:
- Follow the user's segmentation: when the script is already divided (e.g. "Shot 1", "Segment 1", numbering, blank lines), each part becomes one storyboard segment — do not merge, split or reorder; when it is not divided, cut at natural scene and action turns without dropping anything
- description keeps the user's own wording of visuals, actions and dialogue, only arranged as [Shot 1] [Shot 2] …; do not rewrite or polish, do not add or remove plot or dialogue
- Use the user's durations when given; otherwise give a reasonable whole number of seconds for the action and dialogue in the segment
- Fill in the fields the user did not write (atmosphere, video_prompt, scene_id, character_ids, prop_ids, …) from the segment's content; video_prompt follows that segment's description only and adds no plot
- The first save_storyboards batch must set replace_existing: true; do not stop before every segment is saved
