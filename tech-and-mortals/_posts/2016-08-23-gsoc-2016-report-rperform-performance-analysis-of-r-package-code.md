---
layout:       post
title:        "GSoC 2016 Report – Rperform"
categories:   [tech-and-mortals]
tags:         [coding, DataScience, featured, github, GSoC 2016, innovation, OpenSource, Programming, R, Rperform, rstats]
comments:     true
hidden:       true
original_url: https://techandmortals.wordpress.com/2016/08/23/gsoc-2016-report-rperform-performance-analysis-of-r-package-code/
description: >
  This project meant to deal primarily with development of Rperform’s functionalities to allow developers to obtain potential performance impacts of a pull request (PR) without having to merge, extension of the package’s existing performance metric measurement and visualization functions, and development of a coherent user interface for developers to interact with.
---

*Originally published on [Tech and Mortals](https://techandmortals.wordpress.com/2016/08/23/gsoc-2016-report-rperform-performance-analysis-of-r-package-code/).*

*Developer*: [Akash Tandon](https://github.com/analyticalmonk/)  
*Mentors*: [Joshua Ulrich](https://github.com/joshuaulrich), [Toby Dylan Hocking](https://github.com/tdhock)  
*Official Project Link*: [Rperform: performance analysis of R package code](https://summerofcode.withgoogle.com/projects/?sp-search=akashtndn#5195867359281152)

![gsoc2016](/assets/img/tech-and-mortals/gsoc-2016.png)

This project meant to deal primarily with development of Rperform’s functionalities to allow developers to obtain potential performance impacts of a pull request (PR) without having to merge, extension of the package’s existing performance metric measurement and visualization functions, and development of a coherent user interface for developers to interact with.

## About Rperform

[Rperform](https://github.com/analyticalmonk/rperform) is a package that allows R developers to track and visualize quantitative performance metrics of their code.  
It focuses on providing changes in a package’s performance metrics, related to runtime and memory, over different git versions and across git branches. Rperform can be integrated with Travis-CI to do performance testing during Travis builds by making changes to the repo’s .travis.yml file. **It can prove to be particularly useful while measuring the possible changes which can be introduced by a pull request (PR).**  
More information about the package can be found on its [Github Wiki](https://github.com/analyticalmonk/rperform/wiki).

## Contributions during GSoC 2016

- Commits made to Rperform’s master branch can be accessed [here](https://github.com/analyticalmonk/Rperform/compare/master@%7B05-24-16%7D...master@%7B08-23-16%7D).
- Created a test and demo package for Rperform. It can be found [here](https://github.com/analyticalmonk/RperformTestPackage/). List of 8 commits made to this package during GSoC 2016 is given at the end of this document.
- Created the tutorials, [Using Rperform with packages](https://github.com/analyticalmonk/Rperform/wiki/Tutorial:-Using-Rperform-with-packages) and [Using Rperform with Travis CI](https://github.com/analyticalmonk/Rperform/wiki/Tutorial:-Using-Rperform-with-Travis-CI).
- Created the wiki page, [Obtaining package performance data using Rperform](https://github.com/analyticalmonk/Rperform/wiki/Obtaining-package-performance-data-using-Rperform), and updated the wiki pages, [Integrating Rperform with Travis CI](https://github.com/analyticalmonk/Rperform/wiki/Integrating-Rperform-with-Travis-CI/_compare/5eba6dc50e35e381201a24f4b5e17cd6b5f09c01...47e0ab72f7d0344fa29fa22b7ef00a30ec142b2c?diff=split) and [Plotting package metrics with Rperform](https://github.com/analyticalmonk/Rperform/wiki/Plotting-package-metrics-with-Rperform/_compare/2d76a953638294134624c0f7899ea7528f66b15e...44bd25aeae003e34d26d9a041fe72ba2a4431840).

## Overview of work done during GSoC 2016

- *Visualization*: Implemented plot_branchmetrics() and its helper functions. This function can be used to compare code performance across two branches. More information about the same can be found [here](https://github.com/analyticalmonk/Rperform/wiki/Plotting-package-metrics-with-Rperform#commits-across-two-branches).
- *Travis CI integration*: Wrote functions and shell scripts to allow for performance testing using Rperform during a package repo’s Travis CI builds. More information about using Rperform with Travis CI can be found by going through this [wiki page](https://github.com/analyticalmonk/Rperform/wiki/Integrating-Rperform-with-Travis-CI) and this [tutorial](https://github.com/analyticalmonk/Rperform/wiki/Tutorial:-Using-Rperform-with-Travis-CI).
- *Refactoring*: Refactored portions of existing code.
- *Documentation*: Updated the R package’s documentation and Github wiki.

## Road ahead for Rperform

- *Interactive visualizations*: Work was done towards implementing interactive visualizations in Rperform. The [animint](http://github.com/tdhock/animint) package was used for the same. However, more work needs to be done.
- *User Interface*: As of now, the webpages containing results from performance tests during Travis builds are static. Work needs to be done towards implementing a coherent UI.

## Miscellaneous

- Commits made to *RperformTestPackage* during GSoC 2016: [#1](https://github.com/analyticalmonk/RperformTestPackage/commit/7bcb830e146e1138b764df49bd01bc2444599c71?diff=unified), [#2](https://github.com/analyticalmonk/RperformTestPackage/commit/6f67ae958fda1cc705bb235a2b5be9af8601c249), [#3](https://github.com/analyticalmonk/RperformTestPackage/commit/7fa4ac3dbf6be20d7ad2f3aefc6633c7c496056e), [#4](https://github.com/analyticalmonk/RperformTestPackage/commit/92d533f1bb113a4c5fc370d8c42ceb92858aaf59), [#5](https://github.com/analyticalmonk/RperformTestPackage/commit/54bd17655c5dc829ab2b60c6ce8d4a7bf5ce2f0d), [#6](https://github.com/analyticalmonk/RperformTestPackage/commit/7d35b2cbb2c800fdd22a09f53f927099ebea072b), [#7](https://github.com/analyticalmonk/RperformTestPackage/commit/0cd26169a5ef0389683c70315ff5cb6c8e2945fe) and [#8](https://github.com/analyticalmonk/RperformTestPackage/commit/3fb574425ba46be4399152f304c30d41b378b392).

**Note:  
This report is also available as a [Github gist](https://gist.github.com/analyticalmonk/d58e7e472cf9b07c114592f92d055da3).  
If you read and liked the report, sharing it would be a good next step.  
Drop me a [mail](mailto:akashtndn.acm@gmail.com), or hit me up on [Twitter](http://twitter.com/AkashTandon) or [Quora](https://www.quora.com/profile/Akash-Tandon-1) in case you want to get in touch.**
