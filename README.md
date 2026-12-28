# Tech Language Notes

Personal notes, progress logs, and practice code for the programming languages I'm learning and revising.

| Language   | Folder                        | Status      |
|------------|-------------------------------|-------------|
| TypeScript | [`typescript/`](typescript/)  | GeeksforGeeks notes complete (7 sections) |
| JavaScript | [`javascript/`](javascript/)  | GeeksforGeeks notes complete (8 sections + exercises) |
| Java       | [`java/`](java/)              | GeeksforGeeks notes complete (17 sections + exercises) + JavaScript vs Java companions |
| Go         | [`golang/`](golang/)          | GeeksforGeeks notes complete (10 sections + exercises) |
| Python     | [`python/`](python/)          | GeeksforGeeks core notes complete (8 sections + exercises) |

## Repo layout

```
tech-language-notes/
├── typescript/
│   ├── README.md               # topic checklist
│   ├── PROGRESS.md             # dated learning log
│   ├── geeksforgeeks-notes/    # notes from GeeksforGeeks
│   ├── official-docs-notes/    # notes from the official docs
│   └── examples/               # small runnable practice files
├── javascript/
│   ├── geeksforgeeks-notes/
│   └── official-docs-notes/
├── java/
│   ├── geeksforgeeks-notes/
│   └── official-docs-notes/
├── golang/
│   └── geeksforgeeks-notes/
└── python/
    └── geeksforgeeks-notes/
```

Add a new platform (e.g. `w3schools-notes/`, `youtube-notes/`) as another `<platform>-notes/` folder inside the language.

## Branching

| Branch       | Purpose                                                    |
|--------------|------------------------------------------------------------|
| `main`       | Stable, reviewed notes only                                |
| `develop`    | Integration branch — work lands here first                 |
| `typescript` | Active TypeScript work (branched from `develop`)           |
| `javascript` | Created when JavaScript work starts                        |
| `java`       | Active Java work (branched from `develop`)                 |
| `golang`     | Active Go work                                             |
| `python`     | Active Python work                                         |

Flow: `typescript` → PR into `develop` → PR into `main`.
