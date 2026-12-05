# QIMAH AI: Academy submission checklist

**Project:** A bilingual discovery app that connects datasets to surface a candidate opportunity and explain its evidence. Its public transit × health walkthrough uses fictional inventories and deterministic browser calculations. The separate LangGraph factory is the agentic component; it builds and checks a national digital-readiness benchmark on published ITU/WDI data.

| Academy requirement | Where to review it |
|---|---|
| Problem, target users, and why agents are suitable | [Problem statement](../README.md#problem-statement), [intended users](../README.md#intended-users), and [agent roles](../README.md#agents-and-their-roles) |
| Agent architecture and division of responsibilities | [Architecture](../README.md#architecture) and [agent roles](../README.md#agents-and-their-roles) |
| Orchestration and a decision point | [Workflow diagram](WORKFLOW.md): governance checks permission; the metadata agent checks declared comparability before construction |
| Advanced reasoning pattern | [Reflection / Self-Critique](WORKFLOW.md#review-and-correction): one conditional rebuild in the benchmark factory, or stop and request data |
| Tools and AI technologies | [Technology Stack](../README.md#technology-stack) |
| Safeguards and monitoring | Strict aggregate input schema, rights gate, local processing, and elapsed time in the agent trace |
| Normal, invalid, failure, and security cases | [Factory tests](../tests/test_factory.py), [data security tests](../tests/test_data_security.py), and [GitHub Actions](https://github.com/Az1z1/qimah-ai/actions) |
| Installation, running, roadmap, and Academy link | [Project README](../README.md) |
| Demo | [90-second demo](WORKFLOW.md#90-second-demo) |

**Review statement:** The national prototype uses real published data and passed technical checks. The regional mode requires authorized aggregate input. No field trial has established market demand, and no regulatory approval or revenue is claimed. The next proposed pilot measures time per task and traceability against a manual baseline.

The [GitHub repository](https://github.com/Az1z1/qimah-ai) is public and can be reviewed without signing in. The application does not submit the Academy form.
