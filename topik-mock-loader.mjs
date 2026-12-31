import { mountTopikMock, unmountTopikMock, exitTopikExam, topikMockPhase } from "./topik-mock-client.mjs";

globalThis.__topikMock = {
  mount: mountTopikMock,
  unmount: unmountTopikMock,
  exitExam: exitTopikExam,
  getPhase: topikMockPhase,
};
