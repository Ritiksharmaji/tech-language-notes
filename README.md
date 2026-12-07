# Tech Language Notes

Personal notes, progress logs, and practice code for the programming languages I'm learning and revising.

| Language   | Folder                        | Status      |
|------------|-------------------------------|-------------|
| TypeScript | [`typescript/`](typescript/)  | In progress |
| JavaScript | [`javascript/`](javascript/)  | Planned     |
| Java       | [`java/`](java/)              | Planned     |

## Repo layout

```
tech-language-notes/
├── typescript/
│   ├── README.md      # topic checklist
│   ├── PROGRESS.md    # dated learning log
│   └── examples/      # small runnable practice files
├── javascript/
└── java/
```

## Branching

| Branch       | Purpose                                                    |
|--------------|------------------------------------------------------------|
| `main`       | Stable, reviewed notes only                                |
| `develop`    | Integration branch — work lands here first                 |
| `typescript` | Active TypeScript work (branched from `develop`)           |
| `javascript` | Created when JavaScript work starts                        |
| `java`       | Created when Java work starts                              |

Flow: `typescript` → PR into `develop` → PR into `main`.
