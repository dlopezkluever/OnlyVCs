## Below is a recommended order for creating these documents so each naturally builds upon the previous. This sequence ensures we first set the project context (overview, user flow, tech decisions), then define our rules (tech stack, UI, theme, code organization), and finally outline our phased approach and detailed workflows.

1. `project-overview.md`

   - Establish overall project purpose, scope, and goals.

2. `user-flow.md`

   - Clarify how users will interact with the application (landing, registration, navigation, redirects, registration, etc).

3. `tech-stack.md`

   - Describe the core technologies used (Node, Next.js, TypeScript, etc.) and their roles.

4. `ui-theme-rules.md`

   - Define visual and interaction guidelines for building components (including design principles and component behaviors).
   - Establish theming foundations (colors, typography, etc) to be incorporated into UI development.

5. `architecture-and-rules.md`

   - Outline system architecture,  structure, file naming conventions, etc.

6. `./phases/` (subdirectory within `_docs/`)
   - Outline the different phases of the project, and the different tasks and features we'll need to complete in order to complete our goal. Each feature (or group of features) should have its own phase document.

## Below are recommended steps/prompts for creating these files from scratch, with only the project overview needed to start.

'''
Preface: Use the project-overview.md as the source of truth for the rest of the files. 
'''
1. PROMPT:

```
Use @project-overview.md to create user-flow document which should define the user journey through different segments of the application, at their different stages of development

The user journey should take into account the different features the app has & how they are connected to one-another. This document will later serve as a guide for building out our project architecture and UI elements. 

```

2. PROMPT:
''' 
Use @project-overview.md and @user-flow.md to make the recommendations for our tech stack. Some tools I'm personlly comfortable if it helps: TypeScript (language), React (UI library), Tailwind CSS (utility-first CSS framework), Shadcn (component library built on Radix UI and Tailwind), Vite (full-stack React framework with routing), Supabase (database and authentication) but I recgonize we may need completely differet or more tools and technologies to cover all the functionalities of our project. Please output your final collection of technologies into a markdwon file called `tech-stack.md`. Note: this will be the tech stack needed to make the full project as covered by the project over,ver,
'''
3. PROMPT:
'''
Update @tech-stack.md to cover all best-practices, limitations, and conventions for using the selected technologies. It should be thorough, and include important considerations and common pitfalls for each one.
```

4. PROMPT:
'''
Now we want to worry about creating our UI / frontend design. I want my project to be clean and styliztically like OnlyFans and Pateron, do research on their design to learn. Then, Use @project-overview, @user-flow.md, and @tech-stack.md with your research to put together a new file, called `ui-theme-rules.md`. They should focus on common design principles for our application to follow, and should also outline all the colors and styles we're using to create a consistent theme across our application.
```

5. PROMPT :
'''
Using the provided project documents @project-overview, @user-flow.md, and @tech-stack.md , create a comprehensive system architecture and development guide for the  application. Generate a complete markdown file ('architecture-and-rules.md') that includes:

## Required Sections:

1. **System Architecture Overview**
   - High-level architecture diagram/description
   - Technology stack justification
   - Service interactions and data flow

2. **Project Directory Structure**
   - Complete folder hierarchy with explanations
   - File organization principles
   - Module separation guidelines

3. **File Naming Conventions**
   - Consistent naming patterns for all file types
   - Directory naming standards
   - Component and utility naming rules

4. **Code Organization Standards**
   - File structure within components/modules
   - Import/export conventions
   - Function and variable naming patterns

5. **Documentation Requirements**
   - File header documentation standards
   - Function documentation (JSDoc/TSDoc) requirements
   - Inline comment guidelines

6. **Backend Database Schema**
   - Complete Supabase table designs
   - Relationship mappings
   - Index strategies for performance
   - Row Level Security (RLS) policies

7. **Development Rules & Constraints**
   - Maximum file length limit (500 lines)
   - Modularity requirements for AI compatibility
   - Code review and quality standards
   - Testing structure guidelines

## Key Requirements:
- AI-first codebase design (modular, readable, well-documented)
- Scalable architecture that supports the app's social and competitive features
- Clear separation of concerns
- Comprehensive but practical guidelines that a development team can follow
- Specific examples where helpful

The guide should serve as the definitive reference for maintaining code quality and architectural consistency throughout development.
''''
---
'''
6. PROMPT:
'''
We need to define the tasks and features to build our project, progressing from a barebones setup to a minimal viable product (MVP), to a feature-rich polished version.

Create an iterative development plan for the project, outlining the tasks and features needed to reach these phases.

Rules to follow:
- Start with a 'setup' phase: a barebones setup that functions at a basic level but isn’t fully usable (e.g., a minimal running framework or structure).
- Define an 'base' phase: a minimal, usable version with core features integrated (e.g., essential functionality that delivers the project’s primary value).
- Add additional phases as needed. {there can be mulitple phases per major grouping: (mvp) / (post-mvp) / (strech-goals)}  
- Each phase gets one document, detailing its scope and deliverables.
- Focus each phase on delivering a functional product, combining essential features into a cohesive whole (e.g., key components that work together).
- List features with actionable steps (max 5 steps per feature; break down into smaller features if longer).
- Keep phases iterative—each builds on the previous phase, enhancing a working product.

Place these documents in `_docs/phases/`. Review @project-overview.md, @user-flow.md, @tech-stack.md,  to gather relevant context about the project and its features.
```

7. PROMPT
'''
Using @project-overview.md, @user-flow.md, @tech-stack.md, and create an initial update to our README to give a brief overview of our project and its conventions.
```

8: PROMPt
'''
Move all the files to the ._docs/ folder