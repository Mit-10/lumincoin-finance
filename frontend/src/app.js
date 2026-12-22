import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import "./styles/styles.css";
import {Router} from "./router";

class App {
    constructor() {
        new Router();

    }
}

(new App());