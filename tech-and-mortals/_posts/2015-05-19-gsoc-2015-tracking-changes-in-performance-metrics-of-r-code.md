---
layout:       post
title:        "GSoC 2015: Tracking changes in performance metrics of R Code"
categories:   [tech-and-mortals]
tags:         [featured, GSoC 2015, GSoC2015-R, R]
comments:     true
hidden:       true
original_url: https://techandmortals.wordpress.com/2015/05/19/gsoc-2015-tracking-changes-in-performance-metrics-of-r-code/
description: >
  This is the first in a series of posts I will write as I work through the summer on my project as a part of Google Summer of Code 2015.
image:        /assets/img/tech-and-mortals/gsoc-2015.jpg
---

*Originally published on [Tech and Mortals](https://techandmortals.wordpress.com/2015/05/19/gsoc-2015-tracking-changes-in-performance-metrics-of-r-code/).*

This blog post comes more than a week late than I had originally intended it to. But well, better late than never!

This is the first in a series of posts I will write as I work through the summer on my project as a part of Google Summer of Code 2015. I will be working for the R Project for Statistical Computing under the guidance of my mentors, Toby Dylan Hocking and Hadley Wickham. What follows is an overview of the project.

![R](/assets/img/tech-and-mortals/r-logo.png)

*Project page on GitHub:* <https://github.com/rstats-gsoc/gsoc2015/wiki/Test-timings-on-Travis>

I had chosen the project title as “Tracking changes in performance metrics of R Code” and that aptly summarizes the package that we I will be working on. **The idea of this project is to provide a package that makes it easy for R package developers to track quantitative performance metrics of their code, over time. It focuses on providing changes brought over in the package’s performance metrics over subsequent development versions, most importantly relating to time and memory.** It will integrate with the git version control system and Travis CI build system to provide and visualize the aforementioned metrics, among other related functions.

The way the package will go about obtaining the metrics would be as follows:

- Store the current version of the test suite file(s) in the package directory.
- Use git checkout to revert to the previous version and run the test(s) against that version, and obtain the performance metrics (time, space or both) in the process.
- Repeat step 2 for a specific number of commits (say, 20).

At each step caution is maintained so that the latest version isn’t lost and the package is reverted to the latest version once the process is complete. Also, the details regarding the process to obtain the performance metrics will be explored in a later blog post.

Toby Hocking, one of my project mentors, had implemented the testThatQuantity package as a proof-of-code which can be found here.  
*testThatQuantity on GitHub:* <https://github.com/tdhock/testthatQuantity>

Below plot shows times for two tests of the Animint package over various versions as measured using the testthatQuantity package.

![Animint metrics](/assets/img/tech-and-mortals/animint-two-tests.png)

Another key aspect of the package is the integration with r-Travis. Given the appropriate setup and presence of a git-pages branch in the package directory, the package user will be able to push the metric plots created after a successful build on Travis-CI to a GitHub page. It will be able to do so through a custom shell script which could be generated through one of the package’s functions. For those familiar with the workings of Travis, the script will be run under the after_success commands in .travis.yml. The shell script will in turn, run the R script for generating the required plots before pushing them to the GitHub page.

Sounds good, eh? Needless to say, I am quite excited and looking forward to complete the project successfully! I will be updating more of the specifics as the project progresses.
