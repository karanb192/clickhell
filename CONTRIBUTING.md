# Build a course

Choose one frustration a friend can explain in a sentence. Define what counts as success and one plausible mistake. Use fictional details. Keep every action on the page and leave personal information, external requests and real payments out.

1. Add a lowercase slug and course to `site/courses.mjs`. Use a permanent slug without dots. Set the name, fictional service, goal, tagline, finish message and version. Increment the version when the meaning of an action changes.
2. Use `question` for a single choice or `checklist` for multiple switches. The answer index starts at zero. Checkbox masks use bit zero for the first item. A mask of 5 selects the first and third items. The last action in a checklist submits the current mask. A stage allows up to ten actions.
3. Give each mistake specific feedback. Keep the goal visible through the Goal control. Make every path operable with a keyboard. Treat submitted content as code for review. The templates expect trusted strings and markup.
4. Add a title and original illustration in `build.mjs`, plus contrasting poster colours in `site/style.css`. Keep names short enough for the phone layout.
5. Add a solution to both test suites. The current browser tests also expect the first action at index zero to be a wrong turn. Adapt that fixture if the new opening differs.
6. Rebuild, run both test suites and check the generated page at phone and desktop widths. Include the generated files in the same change.

Share the goal, win condition, likely wrong turn and test results with your change. Keep unverified times out of the default game. Avoid recording anything outside the fictional page when submitting footage.
