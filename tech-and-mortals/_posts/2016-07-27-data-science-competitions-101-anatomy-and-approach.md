---
layout:       post
title:        "Data Science Competitions 101: Anatomy and Approach"
categories:   [tech-and-mortals]
tags:         [analytics, analyticsvidhya, DataScience, featured, github, Kaggle, opensource, Programming, Python, R, rstats]
comments:     true
hidden:       true
original_url: https://techandmortals.wordpress.com/2016/07/27/data-science-competitions-101-anatomy-and-approach/
description: >
  I recently participated in a weekend-long data science hackathon, titled ‘The Smart Recruits’. Organized by the amazing folks at Analytics Vidhya, it saw some serious competition.
---

*Originally published on [Tech and Mortals](https://techandmortals.wordpress.com/2016/07/27/data-science-competitions-101-anatomy-and-approach/).*

I recently participated in a weekend-long data science hackathon, titled ‘The Smart Recruits’. Organized by the amazing folks at [Analytics Vidhya](https://analyticsvidhya.com/), it saw some serious competition. Although my performance can be classified as decent at best (47 out of 379 participants), it was among the more satisfying ones I have participated in on both AV [(profile)](http://datahack.analyticsvidhya.com/user/profile/data_vinci) and Kaggle [(profile)](http://kaggle.com/akashtandon) over the last few months. Thus, I decided it might be worthwhile to try and share some insights as a data science autodidact.

![TheSmartRecruits_AnalyticsVidhya](/assets/img/tech-and-mortals/smart-recruits-analytics-vidhya.jpg)

## The problem

The competition required us to use historical data to create a model to help an organization pick out better recruits. The evaluation metric to be used for judging the predictions was [AUC](https://www.kaggle.com/wiki/AreaUnderCurve) (area under the ROC curve). You can read the problem statement on the competition [page](https://analyticsvidhya.com/).

## The Data

The hackathon itself was a weekend-long sprint and the data reflected this. The training set (1.2 MB) comprised of 9527 observations consisting of 23 variables including the target variable. The test set (~600 KB) comprised of 5045 observations and 22 predictor variables.

## The Science behind it all

### Code

My code for the competition can be found [here](http://github.com/analyticalmonk/AnalyticsVidhya_SmartRecruits). The code is in [R](https://www.r-project.org/about.html) although the description of my approach towards the problem in this post is presented in a language-agnostic manner.  
As for the choice of language, I used R since I am relatively more proficient with it as compared to Python, my other language of choice for data-intensive work. And that was an important factor considering the sprint nature of the competition. Also, I find R more suited than Python for data manipulation and visualization. I prefer Python when dabbling in deep learning or working with image and textual data. Then again, it’s just my opinion.

*Recommended read: [R vs Python for Data Science: The Winner is …](http://www.kdnuggets.com/2015/05/r-vs-python-data-science.html)*

### Exploration

I spent some time exploring the data and the nature of variables through statistical summaries and visualizations. Getting to know your data is extremely important and just throwing it in a model straightway without doing that is a really bad approach! That can’t be stressed enough.  
That being said, I didn’t spend as much time on this part as one normally would when participating in a month-long Kaggle competition or when working with real-life data. It’s a sprint after all.

*Recommended read: [A Comprehensive Guide to Data Exploration](http://www.analyticsvidhya.com/blog/2016/01/guide-data-exploration/)*

### Cross-validation

If I was forced to choose just one significant learning I have acquired from participating in such competitions, it has to be the importance of cross-validation.  
So the next thing I did after playing around with data for a while was to try and set up a good CV framework. There are all sorts of complicated frameworks that are used by experienced campaigners; peer into an active Kaggle forum and you will know.  
But [k-fold cross validation](https://en.wikipedia.org/wiki/Cross-validation_(statistics)#k-fold_cross-validation), which I used is, in general, a good enough start for most competitions. The decision regarding how to perform the split is critical. Random splits might be good enough at times. Other times the classes (0/1) are unbalanced so you might need to do [stratified sampling](http://stats.stackexchange.com/questions/117643/why-use-stratified-cross-validation-why-does-this-not-damage-variance-related-b) or sometimes time-based splits (month, quarter, year, etc.) will have to be made.

*Recommended read: [Improve Your Model Performance using Cross Validation](http://www.analyticsvidhya.com/blog/2015/11/improve-model-performance-cross-validation-in-python-r/)*

### Feature engineering

As a beginner, I used to stumble across this term quite a lot and was unable to straightaway find some good resource. Over time, I have learnt what it represents and why it’s an indispensable part of any machine learning problem. A quote from this gem of an article, [Discover Feature Engineering](http://machinelearningmastery.com/discover-feature-engineering-how-to-engineer-features-and-how-to-get-good-at-it/), sums it up nicely:

> Feature engineering is the process of transforming raw data into features that better represent the underlying problem to the predictive models, resulting in improved model accuracy on unseen data.

Bulk of my time was spent on this part. Briefly, I encoded the categorical variables (such as Gender, Occupation, Qualification), performed [imputation](https://en.wikipedia.org/wiki/Imputation_(statistics)) to deal with missing/NA values , created new variables and removed some variables.  
*The encoding part* is fairly straightforward; a glance through the code and one can understand the process.  
*Dealing with missing values* is tricky for beginners and experienced campaigners alike. There are various methodologies one might employ. You can do away with incomplete observations altogether. That isn’t a good idea and in a case like ours when we don’t have a lot of data points, it’s a very bad approach. Other usual approach is to use the mean/median/mode of observations for numeric variables. That is what I have used. There are also sophisticated algorithms for imputation. [MICE](http://www.r-bloggers.com/imputing-missing-data-with-r-mice-package/) had given me good results in the past but after trying it out, I chose not to implement it in the final model.  
*Creating new useful variables* was key in this competition. I managed to come up with some useful new features. For example, I split Applicant_DOB into three separate columns for date, month and year and further used the year column to create Applicant_Age.

*Recommended read: [Discover Feature Engineering, How to Engineer Features and How to Get Good at It](http://machinelearningmastery.com/discover-feature-engineering-how-to-engineer-features-and-how-to-get-good-at-it/)*

### The Algorithm

The final model employs [XGBoost](https://github.com/dmlc/xgboost), the most popular algorithm in data science competitions. I also tried out a couple of models from the H2O package but went with XGBoost eventually since it provided better performance both locally and on the public leaderboard.

### Hyperparameter tuning

Simply put, hyperparameters can be thought of as cogs which can be turned to fine-tune the machine that is your algorithm. In case of XGBoost, nrounds (number of iterations performed during training) and max_depth (maximum depth of a tree created during training) are examples of hyperparameters.  
There are automated methods such as [GridSearch](http://scikit-learn.org/stable/modules/grid_search.html) and [RandomizedSearch](http://scikit-learn.org/stable/modules/generated/sklearn.grid_search.RandomizedSearchCV.html) which can be used. I used a manual approach, as described [here](https://www.kaggle.com/c/bnp-paribas-cardif-claims-management/forums/t/19083/best-practices-for-parameter-tuning-on-models/108783#post108783) by Davut Polat, a Kaggle master.

*Recommended read: [How to Evaluate Machine Learning Models: Hyperparameter Tuning](http://blog.turi.com/how-to-evaluate-machine-learning-models-part-4-hyperparameter-tuning)*

### The grind

Solving a problem such as this takes time and perseverance, among other things. Analytics Vidhya’s hackathons have progressively become better in terms of the quality of competition on offer. Having Kaggle grandmasters and masters (including the eventual winner, [Rohan Rao](https://www.kaggle.com/rohanrao)) in the discussion forums, and the competition itself, helped.  
It’s fun so if you are looking to get your hands dirty in a data science competition, don’t think too much. Dive right in. Even if it seems overwhelming at first, you will only end up having fun and learn something along the way.

**The code is available as a [Github repo](https://github.com/analyticalmonk/AnalyticsVidhya_SmartRecruits/tree/master).  
If you read and liked the article, sharing it would be a good next step.  
Drop me a [mail](mailto:akashtndn.acm@gmail.com), or hit me up on [Twitter](http://twitter.com/AkashTandon) or [Quora](https://www.quora.com/profile/Akash-Tandon-1) in case you want to get in touch.**
