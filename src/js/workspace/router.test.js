import { Router } from "./router.js";

const settle = () => new Promise((resolve) => setTimeout(resolve, 60));

describe("phone history", () => {
  let router;
  let open;

  beforeAll(() => {
    document.body.innerHTML = '<aside><article id="page" data-page="home" data-file="readme.txt" tabindex="-1">Home</article></aside>';
    Element.prototype.scrollTo = jest.fn();
    open = false;
    router = new Router({
      article: document.querySelector("#page"),
      fileName: document.createElement("span"),
      isPhone: () => true,
      isClosed: () => !open,
      onOpen: () => (open = true),
      onClose: () => (open = false),
    });
    for (const name of ["about", "work"]) router.pages.set(`/pages/${name}`, { html: name, title: name, page: name, file: `${name}.txt` });
    router.start(false);
  });

  test("Back closes the file that was opened from the chat", async () => {
    await router.open("/pages/about");
    expect([open, location.pathname]).toEqual([true, "/pages/about"]);
    history.back();
    await settle();
    expect([open, location.pathname]).toEqual([false, "/"]);
  });

  test("closing after several files returns to the chat in one step", async () => {
    await router.open("/pages/about");
    await router.open("/pages/work");
    expect(history.state.depth).toBe(2);
    router.close();
    await settle();
    expect([open, location.pathname, history.state.depth]).toEqual([false, "/", 0]);
  });

  test("Back between two files shows the earlier one", async () => {
    await router.open("/pages/about");
    await router.open("/pages/work");
    history.back();
    await settle();
    expect([open, document.querySelector("#page").textContent]).toEqual([true, "about"]);
  });
});
