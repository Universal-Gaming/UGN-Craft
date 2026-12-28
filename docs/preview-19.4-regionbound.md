# Regionbound (19.4 candidate)

The Expedition atlas now remembers a first **recorded** visit coordinate for each discovered region and offers an explicit Track first visit action. These navigation targets do not occupy the twelve personal waypoint slots. The legacy found-name list, fourth-region XP bonus, world save format and server protocol remain compatible. Previously discovered regions without coordinates remain visible and receive a coordinate when revisited, without re-awarding discovery XP. No guessed region locations or automatic target replacement. The additional optional regionVisits field holds at most 32 validated coordinate records.

Validation: unit tests for first coordinate, legacy revisit, malformed records, cap and XP; real mobile game atlas open, legacy recovery, track, HUD, reload, clear, retained personal pins and exact XP; existing camp navigation regression. Draft not deployed.
