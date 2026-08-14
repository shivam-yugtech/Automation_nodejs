const puppeteer = require("puppeteer");
let { email, password } = require("./secrets");
let { answer } = require("./codes");
let cTab;

let browserOpenPromise = puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--start-maximized"],
});

browserOpenPromise
    .then(function (browser) {

        console.log("open browser");

        // Get all open tabs/pages
        let allTabsPromise = browser.pages();

        return allTabsPromise;
    })

    .then(function (allTabsArr) {

        // Select first tab
        cTab = allTabsArr[0];

        console.log("new Tab");

        // Open HackerRank login page
        let visitingLoginPagePromise =
            cTab.goto("https://www.hackerrank.com/auth/login");

        return visitingLoginPagePromise;
    })

    .then(function () {

        console.log("Hackerrank login page opened");

        // Wait for username input
        let emailWillBeTypedPromise =
            cTab.waitForSelector("input[name='username']");

        return emailWillBeTypedPromise;
    })

    .then(function () {

        // Type email
        let emailWillBeTypedPromise =
            cTab.type("input[name='username']", email);

        return emailWillBeTypedPromise;
    })

    .then(function () {

        console.log("email is typed");

        // Wait for password input
        let passwordWillBeTypedPromise =
            cTab.waitForSelector("input[name='password']");

        return passwordWillBeTypedPromise;
    })

    .then(function () {

        // Type password
        let passwordWillBeTypedPromise =
            cTab.type("input[name='password']", password);

        return passwordWillBeTypedPromise;
    })

    .then(function () {

        console.log("password has been typed");

        // Click Login button
        let loginButtonPromise =
            cTab.click(
                ".c-cUYkx.c-cUYkx-dshqME-variant-primary.c-cUYkx-fGHEql-isFullWidth-true.c-cUYkx-ABeol-size-large.hr-inline-flex.hr-justify-center.hr-align-center.hr-p-y-1"
            );

        return loginButtonPromise;
    })

    .then(function () {

        console.log("logged into Hackerrank successfully");

        // Wait and click Algorithms
        let algorithmTabPromise =
            waitAndClick("Algorithms");

        return algorithmTabPromise;
    })

    .then(function () {

        console.log("Algorithm page is open");
        let allQuesPromise = cTab.waitForSelector('a[data-analytics="ChallengeListChallengeName"]');
        return allQuesPromise;
    })
    .then(function(){
        function getAllQueslinks(){
            let allElemArr = document.querySelectorAll('a[data-analytics="ChallengeListChallengeName"]');
            let linkArr = [];
            for(let i=0;i<allElemArr.length;i++){
                linkArr.push(allElemArr[i].getAttribute("href"));
            }
            return linkArr;
        }
        let linkArrPromise = cTab.evaluate(getAllQueslinks);
        return linkArrPromise;
    })
    .then(function(linkArr){
        console.log("link to all ques recived");
        // console.log(linkArr);
        //question solve karna h 

        let questionWillBeSolvedPromise = questionSolver(linkArr[0],0);
        for(let i=1;i<linkArr.length;i++){
            questionWillBeSolvedPromise = questionWillBeSolvedPromise.then(function (){
                return questionSolver(linkArr[i],i);
            })
        }
        return questionWillBeSolvedPromise;
    })
    .then(function(){
        console.log("question is solved");
    })
    .catch(function (err) {

        console.log("ERROR:");
        console.log(err);
    });

// --------------------------------------------------
// Function to wait for an element containing text
// and then click it
// --------------------------------------------------

function waitAndClick(text) {

    return new Promise(async function (resolve, reject) {

        try {

            // Wait until the elements with this class appear
            await cTab.waitForSelector("span.hr-title-sm");

            // Get all elements having this class
            let elements =
                await cTab.$$("span.hr-title-sm");

            // Check every element
            for (let element of elements) {

                // Get text inside the element
                let elementText =
                    await element.evaluate(function (el) {
                        return el.innerText;
                    });

                console.log("Found:", elementText);

                // Compare text
                if (elementText.trim() === text) {

                    // Click Algorithms
                    await element.click();

                    console.log(text + " clicked");

                    resolve();
                    return;
                }
            }

            // If element wasn't found
            reject("Element not found: " + text);

        }
        catch (err) {

            reject(err);

        }

    });
}

function questionSolver(url,indx){
    return new Promise(function(resolve,reject){
        let fullLink = `https://www.hackerrank.com${url}`;
        let goToQuesPagePromise =cTab.goto(fullLink);
        goToQuesPagePromise
            .then(function (){
                console.log("Question opened");
                //tick the custom input box mark
                let waitForCheckBoxAndClickPromise = waitAndClick(".checkbox-input");
                return waitForCheckBoxAndClickPromise;                
            })
            .then(function(){
                //select the box where the code will be typed
                let waitForTextBoxPromise =cTab.waitForSelector("custominput");
                return waitForTextBoxPromise;
            })
            .then(function(){
                let codeWillBeTypedPromise = cTab.type("custominput",answer[indx]);
                return codeWillBeTypedPromise;
            })
            .then(function(){
                //control key is pressed promise
                let controlPressPromise = cTab.keyboard.press("Control");
                return controlPressPromise;
            })
            .then(function(){
                let aKeyPressPromise = cTab.keyboard.press("a");
                return aKeyPressPromise;
            })
            .then(function(){
                let xKeyPressPromise = cTab.keyboard.press("x");
                return xKeyPressPromise;
            })
            .then(function(){
                //select the editor promise
                let cursorOnEditorpromise = cTab.click(".monaco-editor.no-user-select.standalone");
                return cursorOnEditorpromise;
            })
            .then(function(){
                let aKeyPressPromise = cTab.keyboard.press("a");
                return aKeyPressPromise;    
            })
            .then(function(){
                let vKeyPressPromise = cTab.keyboard.press("v");
                return vKeyPressPromise;    
            })
            .then(function(){
                let runBottonClickedPromise = cTab.click(".hr-monaco__run-code");
                return runBottonClickedPromise;
            })
            .then(function(){
                let controlDownPromise = cTab.up("Control");
                return controlDownPromise;
            })
            .then(function(){
                console.log("code Run Successfully");
                resolve();
            })
            .catch(function(err){
                reject(err);
            });
    });
}


