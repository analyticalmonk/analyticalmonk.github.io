---
layout:       post
title:        Analyze pull requests and Travis builds using Rperform
categories:   [tech-and-mortals]
tags:         [DataScience, dataviz, github, Gsoc, GSoC 2016, OpenSource, Programming, R, Rperform, rstats]
comments:     true
hidden:       true
original_url: https://techandmortals.wordpress.com/2016/09/05/analyze-pull-requests-and-travis-builds-using-rperform/
description: >
  In previous posts, I had discussed how Rperform can be used to obtain and visualize package performance data.
---

*Originally published on [Tech and Mortals](https://techandmortals.wordpress.com/2016/09/05/analyze-pull-requests-and-travis-builds-using-rperform/).*

> *Always code as if the guy who ends up maintaining your code will be a violent psychopath who knows where you live.*  
> *– Martin Golding*

In previous posts, I had discussed how [Rperform](http://github.com/analyticalmonk/rperform/) can be used to [obtain](/tech-and-mortals/2016-07-08-obtaining-package-performance-data-using-rperform/) and [visualize](/tech-and-mortals/2016-06-28-visualizing-package-performance-using-rperform-and-grammar-of-graphics/) package performance data. However, real-world software development is a collaborative process. Thus, automating performance testing for your package is not only a good idea, it’s a critical one; testing projects locally might not be good enough. This post will cover usage of Rperform with Travis CI for automated performance testing. **More importantly, we will be able to assess performance impact of incoming PRs**.

## Background

According to Techopedia, Continuous Integration (CI) is…

*“Continuous integration (CI) is a software development practice in which each member of a development team integrates his work with that produced by others on a continuous basis.”*

For a more comprehensive introduction to CI, refer to the blog, [A Simple Guide to Understanding Continuous Integration (CI)](http://www.nutcache.com/blog/simple-guide-understanding-continuous-integration-ci/), by Nutcache.

**[Travis CI](http://travis-ci.org/)** is a hosted, distributed [continuous integration](https://en.wikipedia.org/wiki/Continuous_integration) service used to build and test software projects hosted on [GitHub](https://en.wikipedia.org/wiki/GitHub). **Open source projects may be tested at no charge via travis-ci.org.** Private projects may be tested at the same location on a fee basis.  
The travis system provides support for many major programming languages, including [R](https://docs.travis-ci.com/user/languages/r/). Detailed documentation is available on their website, including a [guide for complete beginners](https://docs.travis-ci.com/user/for-beginners) to continuous integration and a [tutorial](https://docs.travis-ci.com/user/getting-started) for using Travis CI with a github hosted repository.

**[Rperform](https://github.com/analyticalmonk/rperform)** is a package that allows R developers to track and visualize quantitative performance metrics of their code. It was initiated as a [GSoC 2015 project](https://www.google-melange.com/archive/gsoc/2015/orgs/rproject/projects/akashtndn.html) and was also a part of [GSoC 2016](https://summerofcode.withgoogle.com/projects/?sp-search=akashtndn#5195867359281152) under the organization, [R Project for Statistical Computing](https://www.r-project.org/).  
It focuses on providing changes in a package’s performance metrics, related to runtime and memory, over different git versions and across git branches. Rperform can be integrated with Travis CI to do performance testing during Travis builds by making changes to the repo’s .travis.yml file. **It can prove to be particularly useful while measuring the possible changes which can be introduced by a pull request (PR).**  
More information about the package, including introductory tutorials, can be found on its [Github Wiki](https://github.com/analyticalmonk/rperform/wiki).

## Overview

When code is pushed into a repository using Travis CI, a [build](https://en.wikipedia.org/wiki/Build_automation) for the project gets triggered on the Travis system. A build gets triggered in the event of an incoming pull request (PR) as well. All that needs to be done for Travis to work is to include a configuration file in the github repo, and enable it for the repository you want to build on your Travis profile page.

<figure>
  <img src="/assets/img/tech-and-mortals/travis-steps.png" alt="travis_steps" />
  <figcaption>Image from <a href="https://travis-ci.org">https://travis-ci.org</a></figcaption>
</figure>

By adding a few lines to the Travis configuration file, Rperform can be set up to run each time a build gets triggered. The results for each build are saved as a webpage in a subdirectory named ‘*Rperform*‘ on the repo’s gh-pages branch. An example of such a webpage can be found [here](http://akashtandon.com/PRDemo_Rperform/Rperform).

## Setup

### Dummy package

We will use a dummy package to understand how Rperform can be integrated with Travis CI builds. This package, [PRDemo_Rperform](https://github.com/analyticalmonk/PRDemo_Rperform), is hosted on Github and is already set up to run Rperform with Travis. Before being configured for Rperform, the .travis.yml file [looked like this](https://github.com/analyticalmonk/PRDemo_Rperform/blob/3fb574425ba46be4399152f304c30d41b378b392/.travis.yml), as opposed to [how it looks now](https://github.com/analyticalmonk/PRDemo_Rperform/blob/3fb574425ba46be4399152f304c30d41b378b392/.travis.yml).  
**Rest of the section explains the steps that were followed to configure the repo.**

*Note: Steps provided in this section can also be found as a [follow-along tutorial](https://github.com/analyticalmonk/Rperform/wiki/Tutorial:-Using-Rperform-with-Travis-CI) on Rperform’s wiki.*

### Step 1: Generation of an encrypted access token

You will need to generate an access token that will be used to allow Travis to push a webpage containing Rperform’s results to your GitHub repo’s gh-page branch. This will be some really long alphanumeric string. You can generate one by going to `settings -> personal access tokens -> generate new token`. **Since we are working with a public repo, selecting only the *public_repo* option under scope would do.**

You will also need to install the travis ruby framework.

`gem install travis`

After installing, navigate to your git repo for the project you want to enable automatic pushing of content for, and then login to travis-ci and secure the GitHub token.

```shell
travis login
travis encrypt GH_TOKEN="yourgithubtoken"
```

This will generate output that should be copied to your .travis.yml file in a subsequent step. We will refer to this output as *yoursecurestring*. Essentially we have created an environment variable GH_TOKEN with your actual GitHub token, that is encrypted on the travis-ci servers. **So this way you don’t expose your actual GitHub token to anyone who looks at your .travis.yml file!**

### Step 2: Creation of gh-pages branch

- Create and checkout into an orphan gh-pages branch in the RperformTestPackage directory. *This step is required if a gh-pages branch doesn’t already exist for the repo. Otherwise, simply checking out into the gh-pages branch will do.*

```shell
cd RperformTestPackage
git checkout --orphan gh-pages
git rm -rf .
```

- Make an Rperform directory and create an empty *index.html* file inside it.

```shell
mkdir Rperform
touch Rperform/index.html
```

- Commit and push the changes. Then, checkout into the master branch.

```shell
git add Rperform/index.html
git commit -m "Added Rperform directory in gh-pages branch"
git push origin gh-pages
git checkout master
```

### Step 3: Updating the .travis.yml file

- For a sample .travis.yml file configured to work with Rperform, look [here](https://github.com/analyticalmonk/Rperform/blob/master/SampleFiles_TravisPR/sample_travis.yml). We use this sample file as a reference.
- Add the package names given under *r_packages* and *r_github_packages* in the sample file to your .travis.yml file under the respective sections.

```yaml
r_packages:
  - microbenchmark
  - roxygen2
  - rmarkdown

r_github_packages:
  - analyticalmonk/Rperform
```

- Add the command given under *before_script* in the sample file to your .travis.yml file.

```yaml
before_script:
- travis_wait 30 source `Rscript -e "cat(find.package(\"Rperform\"))"`/push_gh_pages.sh
```

- Next, we need to configure our environment variables.

```yaml
env:
  global:
  - secure: "ENTER_YOUR_ENCRYPTED_GITHUB_ACCESS_TOKEN_HERE"
  - USER_EMAIL="INSERT_A_VALID_EMAIL_ID_HERE"
  - USER_NAME="INSERT_USERNAME_HERE"
  - PR_COMMAND="Rperform::plot_PR_webpage('./INSERT_PATH_TO_TEST_DIR/INSERT_TEST_NAME_HERE', metric = 'time')"
  - RPERFORM_COMMAND="Rperform::plot_webpage(test_directory = './INSERT_PATH_TO_TEST_DIR/', metric = 'time')"
```

Your *encrypted_github_access_token* is nothing but the *yoursecurestring* generated in Step 1.  
USER_EMAIL and USER_NAME aren’t required but put them in anyway if you want.  
RPERFORM_COMMAND and PR_COMMAND are the Rperform commands run when a regular build and Pull Request build are triggered respectively. We will focus on regular builds. More on PR builds in another tutorial.

*When configured for PRDemo_Rperform, these environment variables look like this:*

```yaml
env:
  global:
  - secure: "p17aMAh2hcyzK59ExIh8wCirdFvZM/BdoOavFomi4oIF4vIN51XDEoIQgySHcL2dEr24BJapIJTrFnfTOzc/6dyfEnF5HJssn1ilBM5jCWy2jY5fQDm0VZqqIHH8bFKRuoC2v6phP3wgKVK8YBAqpbpM338v0RsxAVNjtw0Rf1UO3h4RQMxn+BSvGiB7RKM+7Q24qpmzFxUNvDPT+R67Tguz92ohyoFj4fC9tWYU+qJuznGiciOTtI3wkfaD/zxIt+LjfpxKUJlNzD0Vq4jAmzrO8C5F5YSXGiwtrPoJhnUoQRvDVH4RChQvybCQ9CjzuMSp36DS/5FdDtve5GrmFcW2chSL/DC4/6ZEQLnpc8bU5WkfsTwt5eEvxesSBilGvihg2WwQLXJMeZUf0LSJKm0a4wJCRxqb9kkq0bRHZnv/CP2XZ9VD4rzCIS7zBYk3CI5UR2NYKFHNTy4mv7jeKFgWvSJFCiERW9BIdS0hUK00y/6g1lItdiPbUwllcORzzuqXHO+YD54JqzhWpIzCIlXZzdXBeaZTPoZy04iNeQREVZBR/YCEpL7ilQpZQ07yxV05IZZXiM/B4llBdgZPhUTH/anxCO6Y4x84r6zYZ/ph4+QzO4W3AC+p3wi/6B076+kHUr/0tuO1Q0hrJACGAE8LOMGG04Lc/eBWFReTido="
  - USER_EMAIL="analyticalmonk@github.com"
  - USER_NAME="analyticalmonk"
  - PR_COMMAND="Rperform::plot_PR_webpage(test_path = './tests/testthat/testTime.R', metric = 'time')"
  - RPERFORM_COMMAND="Rperform::plot_webpage(test_directory = './tests/testthat', metric = 'time')"
```

- Add and commit the changes.

```shell
git add .
git commit -m "Configured Travis CI to run Rperform"
```

## How it works?

As explained in a [previous post](/tech-and-mortals/2016-07-08-obtaining-package-performance-data-using-rperform/), [Rperform](https://github.com/analyticalmonk/Rperform) can be used for performance testing by analyzing a package’s test files. In PRDemo_Rperform’s case, there are [two types of functions](https://github.com/analyticalmonk/PRDemo_Rperform/tree/master/R) which need to be analyzed. We do so by running Rperform commands, written into the .travis.yml file as environment variables in the previous section, on the [packages’s test files](https://github.com/analyticalmonk/PRDemo_Rperform/tree/master/tests/testthat).

The performance test results generated (as webpages) for the PRDemo_Rperform can be found here: <https://github.com/analyticalmonk/PRDemo_Rperform/tree/gh-pages/Rperform>. Latest build results can be directly viewed here: <https://analyticalmonk.github.io/PRDemo_Rperform/Rperform>.

*Note: The shell script responsible for pushing generated webpages to the repo can be found [here](https://github.com/analyticalmonk/Rperform/blob/master/inst/push_gh_pages.sh).*

### Pull Requests

Provided that a PR is started by a contributor (someone with access to the repository), a performance webpage will be generated for it as well. Two PRs were started for PRDemo_Rperform, as seen [here](https://github.com/analyticalmonk/PRDemo_Rperform/pulls). One of them was by the repo owner and other by a contributor. **Through the webpages generated for both [PR#1](https://github.com/analyticalmonk/PRDemo_Rperform/blob/gh-pages/Rperform/index_buildnum4.html) and [PR#2](https://github.com/analyticalmonk/PRDemo_Rperform/blob/gh-pages/Rperform/index_buildnum7.html), we can assess the potential performance impact of merging them.**

For example, PR#2 slows down the justTimeIt2() function.

<figure>
  <img src="/assets/img/tech-and-mortals/prdemo-rperform-pr.png" alt="PRDemo_RperformPR" />
  <figcaption>After the merge, the test for justTimeIt2() takes ~0.8 seconds as opposed to 0.4 previously.</figcaption>
</figure>

*Tip: To see the webpage for yourself, copy the contents of the HTML file into a real-time HTML editor such as [this one](http://htmledit.squarefree.com/).*

## Road Ahead

Work needs to be done on creating a UI. Also, there are minor functions yet to implemented for the case of PR builds. But the package, even in its current state, should prove to be pretty useful. If you are an R package developer, please [try out Rperform](http://github.com/analyticalmonk/rperform/) on your code and provide feedback if possible.

**Note:  
If you want to get in touch, drop me a [mail](mailto:akashtndn.acm@gmail.com), or hit me up on [Twitter](http://twitter.com/AkashTandon), [Github](http://github.com/analyticalmonk) or [Quora](https://www.quora.com/profile/Akash-Tandon-1).**  
**If any problem arises, please [open an issue](http://github.com/analyticalmonk/rperform/issues) on Github.  
You can find out more about me on my [personal webpage](http://akashtandon.com/).**
