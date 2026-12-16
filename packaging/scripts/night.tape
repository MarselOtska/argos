Output docs/assets/night.gif

Set Shell "zsh"
Set FontSize 16
Set Width 1240
Set Height 860
Set Padding 28
Set Theme "Catppuccin Mocha"
Set TypingSpeed 45ms
Set CursorBlink false

Hide
Type "export PATH=$ARGOSCTL_BIN:$PATH CLICOLOR_FORCE=1 PS1='$ ' && argosctl() { command argosctl replay crates/argosctl-core/fixtures/demo-night --seconds 20; } && clear"
Enter
Show

Sleep 600ms
Type "argosctl run --until 07:30"
Sleep 400ms
Enter
Sleep 24s
