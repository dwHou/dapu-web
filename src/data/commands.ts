export const commands = {
  clone: 'git clone https://github.com/dwHou/dapu.git\ncd dapu\npython3 --version\ngit --version',
  evidence: 'repo="/path/to/project"\nmkdir -p build\npython3 -m dapu planner-input "$repo" --ref HEAD \\\n  --learner "I know Python and want to understand the core workflow" \\\n  --output build/evidence.json',
  build: 'python3 -m dapu build "$repo" build/plan.json build/course\npython3 -m dapu verify build/course',
  show: 'python3 -m dapu show build/course "step-id-from-course" --diff',
  history: 'git --git-dir=build/course/replay.git \\\n  log --reverse --oneline replay',
};
