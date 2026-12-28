# Provisioner (19.5 candidate)

Normal foods, plantable foods and drinks now use one consistent local gameplay action. Existing nutrition values, drink containers and trail meal effects are preserved. Their actual restored food is reported after successful consumption; a meter that already displays full (20/20) no longer wastes an item because of fractional depletion. A plantable food says Plant when farmland is usable, Eat otherwise, following existing interaction priorities. Selected food and drink shows nutrition on the quick-bar readout and in field inventory. Original procedural feedback uses the existing mute preference. No stock grants, change in world saves, server authority or live deployment.

Verification: exact nutrition and capped restoration, full/dead/missing stock protection, drink container and meal effect tests; actual mobile food use, crop planting, container return, full-meter protection and reload, plus updated A/B toolbelt regression.
