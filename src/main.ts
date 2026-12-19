import "@material/web/labs/gb/styles/m3.css";
import "./theme/material-dark.css";
import "./app.scss";
import App from "./App.svelte";
import {mount} from "svelte";

const target = document.getElementById("app");
if (!target) {
    throw new Error("Unable to mount app: #app element not found");
}

const app = mount(App, {
    target
});

export default app;
