'use strict';
/* Projects live here. Add another by pushing a second object with the same shape. */
window.PROJECTS=[{
id:"bearing",
title:"Bearing fault detector",
line:"Find the damage inside a motor bearing by listening to how it shakes.",
repo:"bearing-fault-detection",
parts:["Get set up","Meet the bearings","Find the knock","Build the detector","Show your work"],
sessions:[

/* ---------------- 1 */
{id:"s1",part:0,min:60,title:"See what you're building",
goal:"Understand the whole project in plain words, then create its home on GitHub.",
steps:[
{k:"read",t:"The problem",b:[
"Almost everything that spins sits on bearings: motors, fans, pumps, car wheels. When a bearing fails, the machine stops, and it can take other parts with it.",
"Opening a machine to look is slow and expensive. So engineers fix a small vibration sensor to the outside and listen. Your project is to do that listening with code.",
"You'll use real recordings from a motor at Case Western Reserve University in the U.S. Some bearings were healthy. Others had a small pit cut into them on purpose."]},
{k:"play",t:"Make it knock",w:"bearing",b:[
"This is the bearing from the recordings, slowed right down. It has 9 balls rolling between two rings, called races. The inner race turns with the shaft. The outer race stays still.",
"Choose where the damage is and watch the paper strip. Each time a ball rolls over the pit, the machine gets a tiny knock. Drag the bearing to turn it yourself."]},
{k:"quiz",t:"Before you move on",q:"With damage on the outer race, about how many knocks do you get for each full turn of the shaft?",
o:["Exactly 9, one for each ball","About 3.6","Exactly 1"],a:1,
why:"The balls travel round more slowly than the shaft, at about 0.4 of its speed. So in one shaft turn, about 0.4 x 9 = 3.6 balls pass the pit. That number is the key to the whole project, because every kind of damage has its own."},
{k:"read",t:"The plan in five moves",list:[
"Load the recordings into Python.",
"Plot a healthy bearing next to a damaged one.",
"Work out by hand how often the damage should knock, then find that knock in the data.",
"Write a detector that says which race is damaged, and test it on bearings it hasn't met.",
"Publish it, so lecturers and employers can see what you did."],
b:["You don't need parts, a lab or MATLAB. A laptop with a browser is enough, and everything here is free."]},
{k:"do",t:"Sign in to GitHub",b:["GitHub is where engineers and programmers keep their work in public. Think of it as your portfolio's address.",
"If you already have an account, use that one. GitHub's rules allow one free personal account each, and your past work already lives there."],
list:["On your laptop, open [github.com](https://github.com) and sign in.",
"Click your picture, then Settings, then Emails. Keep your personal email as the main one, and add your student email as a second.",
"In Settings, open Password and authentication. Turn on two-factor authentication and save the recovery codes somewhere safe."]},
{k:"do",t:"Create the project's home",b:["A project on GitHub is called a repository, or repo. It's a folder with a memory: it keeps every version you save."],
list:["Click the + at the top right, then New repository.",
"Name it `bearing-fault-detection`.",
"Description: Finding damage in motor bearings from vibration recordings.",
"Choose Public.",
"Turn on Add README.",
"Click Create repository."],
see:"A page with your repo's name and a README below it.",
save:["repoLink","Paste your repo's web address","https://github.com/you/bearing-fault-detection"]},
{k:"say",q:"A friend asks what your project does. What do you say?",
a:"A damaged bearing knocks each time a ball rolls over the damage. The shape of the bearing tells you how often that should happen. I look for that exact rhythm in a vibration recording, and the rhythm tells me which part is damaged."}
]},

/* ---------------- 2 */
{id:"s2",part:0,min:60,title:"Write your first Python",
goal:"Open Google Colab, run four lines, and calculate the number you'll hunt for.",
steps:[
{k:"read",t:"What Colab is",b:[
"Python is the language you'll write in. Google Colab is a web page that runs it on Google's computers, so there's nothing to install and your laptop does no heavy work.",
"A Colab file is called a notebook. It's made of boxes called cells. You type in a cell, press the play button, and the answer appears underneath. Your notes, code and plots stay together, like a lab book."]},
{k:"do",t:"Open a notebook",list:[
"On your laptop, open [colab.research.google.com](https://colab.research.google.com) and sign in with your Google account.",
"Choose New notebook.",
"Click the name at the top left and change it to `bearing_faults.ipynb`."],
see:"An empty cell with a round play button on its left.",
bad:[["It says connecting for a long time","Wait a minute, then refresh the page. Google is finding you a free computer."]]},
{k:"code",t:"Say hello",b:["Type this yourself. Typing is slower than copying, but it's how the patterns get into your head. Then press play, or hold Shift and press Enter."],
code:[['print("Hello, bearing")',"`print` shows something on the screen. The quotes tell Python this is text, so it shows it exactly as written."]],
out:"Hello, bearing",
bad:[["SyntaxError","Check that you have both quotes and both brackets."],["NameError: name 'Print'","Python cares about capitals. Use a small p."]]},
{k:"read",t:"Where 3.585 comes from",b:[
"In the last session you counted about 3.6 knocks per shaft turn. The exact figure for this bearing is 3.585. You'll prove it from the bearing's measurements in session 11.",
"The motor turned at 1,797 revolutions per minute. Divide by 60 to get turns per second. Multiply by 3.585 to get knocks per second."]},
{k:"code",t:"Calculate the knock",b:["Click + Code to add a new cell, then type:"],
code:[
['rpm = 1797',"Makes a box called `rpm` and puts 1797 in it. A named box like this is a variable. The = sign means store this, so it isn't the equals sign from maths."],
['turns_per_second = rpm / 60',"Uses the number in `rpm`, divides by 60, and stores the answer in a new box. The / means divide."],
['knock = 3.585 * turns_per_second',"The * means multiply. This is knocks per turn times turns per second."],
['print(knock)',"Shows the answer. No quotes this time, because you want the number inside the box and not the word."]],
out:"107.37075"},
{k:"check",t:"What did you get?",key:"predOuter",q:"Type the number Colab printed.",ans:107.37,tol:0.15,unit:"Hz",
ok:"That's your target. Hz means times per second. Damage on this outer race should knock about 107 times every second.",
no:"Look for a swapped digit in 1797 or 3.585, and check you divided by 60."},
{k:"quiz",t:"Guess before you run it",q:"If the motor slows down to 1,730 rpm, what happens to the knock?",
o:["It stays at 107.4","It gets slower","It gets faster"],a:1,
why:"The knock is tied to the shaft, so a slower shaft gives a slower knock. Change `rpm` to 1730 and run the cell to see 103.4. Then change it back to 1797."},
{k:"save",m:"Calculate the outer race knock frequency",b:["This puts your notebook on GitHub and records the date. Do it at the end of every session. A steady history shows people the work was really yours."],
first:true},
{k:"say",q:"What is a variable, and why use one?",
a:"It's a named box that holds a value. If the speed changes, I change it in one place and every calculation that uses it updates."}
]},

/* ---------------- 3 */
{id:"s3",part:0,min:60,title:"Lists, loops and functions",
goal:"Learn the three ideas that do nearly all the work in this project.",
steps:[
{k:"do",t:"Start every session like this",b:["When you leave Colab for a while, it forgets the values in your boxes. Your typed code is safe, but it needs running again."],
list:["Open your notebook from [colab.research.google.com](https://colab.research.google.com). It's saved in your Google Drive.","In the menu, choose Runtime, then Run all."],
see:"Every cell runs again from top to bottom."},
{k:"code",t:"A list holds many values",b:["The motor was recorded at four speeds. Put them in one place."],
code:[
['speeds = [1797, 1772, 1750, 1730]',"Square brackets make a list, with commas between the items."],
['print(speeds[0])',"Gets the first item. Python counts from 0, so [0] is first and [1] is second."],
['print(len(speeds))',"`len` counts how many items there are."]],
out:"1797\n4"},
{k:"quiz",t:"Quick check",q:"What does speeds[3] give you?",o:["1750","1730","An error"],a:1,
why:"Counting from 0: 1797 is [0], 1772 is [1], 1750 is [2] and 1730 is [3]. Asking for [4] would give an IndexError."},
{k:"code",t:"A loop repeats work",
code:[
['for rpm in speeds:',"Takes each speed in turn and calls it `rpm`. The colon says the repeated lines come next."],
['    print(rpm, rpm / 60)',"The four spaces matter. They show this line belongs to the loop, so it runs once for every speed."]],
out:"1797 29.95\n1772 29.533333333333335\n1750 29.166666666666668\n1730 28.833333333333332",
bad:[["IndentationError","The second line needs four spaces, or one press of Tab, at the start."],["SyntaxError: expected ':'","Add the colon at the end of the first line."]]},
{k:"code",t:"A function is a tool you make",b:["You'll need the knock calculation again and again, so turn it into a tool with a name."],
code:[
['def knock_rate(rpm, per_turn):',"`def` creates a function called `knock_rate`. The names in brackets are what you must give it."],
['    return per_turn * rpm / 60',"`return` hands back the answer."],
['',""],
['print(knock_rate(1797, 3.585))',"Uses your tool. 1797 goes in as `rpm` and 3.585 as `per_turn`."]],
out:"107.37075"},
{k:"code",t:"Put all three together",
code:[
['for rpm in speeds:',"One pass for each speed in the list."],
['    print(rpm, round(knock_rate(rpm, 3.585), 1))',"Calls your function, then `round(..., 1)` keeps one decimal place."]],
out:"1797 107.4\n1772 105.9\n1750 104.6\n1730 103.4"},
{k:"check",t:"Your prediction table",q:"What knock rate did you get at 1,750 rpm?",ans:104.6,tol:0.1,unit:"Hz",key:"pred1750",
ok:"Right. You now have a prediction for every motor speed, made before looking at any data. That's good practice, because nobody can say you fitted the answer afterwards.",
no:"Check the list has 1750 in it and that per_turn is 3.585."},
{k:"save",m:"Predict the knock rate at four motor speeds"},
{k:"say",q:"Why write a function when you could type the sum each time?",
a:"I write it once, test it once and give it a clear name. If there's a mistake, I fix it in one place."}
]},

/* ---------------- 4 */
{id:"s4",part:1,min:60,title:"Load the real recordings",
goal:"Bring a healthy bearing and a damaged one into your notebook.",
steps:[
{k:"read",t:"What a recording is",b:[
"The sensor on the motor is an accelerometer. It measures how hard the metal is being shaken, thousands of times a second. A recording is just that long list of numbers.",
"The files end in .mat, which is MATLAB's format. You don't need MATLAB. A free Python library called SciPy opens them."]},
{k:"do",t:"Run your notebook first",list:["Open your notebook and choose Runtime, then Run all."]},
{k:"code",t:"Build a loader",b:["This is the longest function so far. Tap each line to see its job."],
code:[
['import os',"Brings in Python's toolbox for working with files."],
['import urllib.request',"Brings in a toolbox that downloads things from the web."],
['from scipy.io import loadmat',"Takes one tool, `loadmat`, from SciPy. It opens MATLAB files."],
['',""],
['SITE = "https://engineering.case.edu/sites/default/files/"',"The web folder where the university keeps the recordings."],
['',""],
['def load(number):',"Makes a tool called `load`. You give it a file number, such as 97."],
['    name = f"{number}.mat"',"The f before the quotes lets you drop a value into text. For 97 this makes 97.mat."],
['    if not os.path.exists(name):',"Checks whether the file is already here, so you don't download it twice."],
['        urllib.request.urlretrieve(SITE + name, name)',"Downloads the file and saves it under that name. Note the eight spaces: this line belongs to the `if`."],
['    data = loadmat(name)',"Opens the file. It holds several recordings, each with a label."],
['    return data[f"X{number:03d}_DE_time"].ravel()',"Picks the sensor next to the damaged bearing. DE means drive end. `:03d` turns 97 into 097 to match the label, and `.ravel()` flattens the numbers into one simple list."]],
bad:[["IndentationError","Lines inside `def` need four spaces. The line inside `if` needs eight."]]},
{k:"code",t:"Load two bearings",b:["File 97 is a healthy bearing. File 130 has a pit in the outer race 0.007 inches wide, about 0.18 mm."],
code:[
['healthy_raw = load(97)',"Downloads and opens the healthy recording."],
['outer = load(130)',"Downloads and opens the one with outer race damage."],
['print(len(healthy_raw), len(outer))',"Counts the measurements in each."],
['print(outer[:5])',"Shows the first five numbers. `[:5]` means from the start up to five."]],
out:"243938 121991\n[ 0.00852784  0.4235496   0.01299481 -0.26517535  0.23715529]",loose:true,
bad:[
["HTTPError or URLError","The university's site may be busy, so wait and try again. If it keeps failing, open the [healthy](https://engineering.case.edu/bearingdatacenter/normal-baseline-data) and [damaged](https://engineering.case.edu/bearingdatacenter/12k-drive-end-bearing-fault-data) pages on your laptop and download the files. In Colab, click the folder icon on the left and drag them in. Keep the names 97.mat and 130.mat. Your loader will find them."],
["NameError: name 'load'","Run the loader cell above first."],
["KeyError","Check the label line: X, then `{number:03d}`, then `_DE_time`."]]},
{k:"check",t:"Did it load?",key:"nOuter",q:"How many measurements are in the outer race recording?",ans:121991,tol:0,unit:"",
ok:"That's the right file: about ten seconds of a real motor.",
no:"You should see two numbers. The second one is the outer race recording."},
{k:"save",m:"Load healthy and damaged bearing recordings"},
{k:"say",q:"What does your data actually measure?",
a:"How hard the motor's casing shakes, measured by an accelerometer near the bearing. The damaged recordings have 12,000 measurements for every second."}
]},

/* ---------------- 5 */
{id:"s5",part:1,min:45,title:"Catch the hidden trap",
goal:"Find a problem in this famous dataset that many people miss, and fix it.",
steps:[
{k:"read",t:"Sampling rate",b:[
"Sampling rate means how many measurements were taken each second. The damaged recordings you're using were taken at 12,000 a second.",
"If you treat a recording as 12,000 a second when it was really 48,000, everything looks four times slower than it was. Every frequency you find will be wrong."]},
{k:"code",t:"Test the healthy files",b:["Each full test lasted about ten seconds. Check whether that's what the files say."],
code:[
['for number in [98, 131]:',"File 98 is healthy. File 131 is damaged. Both ran at the same motor load."],
['    signal = load(number)',"Loads each one in turn."],
['    print(number, len(signal), round(len(signal) / 12000, 1))',"Shows how many seconds it would last at 12,000 measurements a second."]],
out:"98 483903 40.3\n131 122426 10.2"},
{k:"quiz",t:"What went wrong?",q:"At 12,000 a second the healthy file would last 40 seconds, but the damaged one lasts 10. What's the best explanation?",
o:["The healthy motor ran four times longer","The healthy file was recorded four times faster, at 48,000 a second","The file is broken"],a:1,
why:"483,903 divided by 48,000 is 10.1 seconds, which matches the damaged test. Published studies of this data say the same. Some projects online miss it, so finding it yourself is worth a line in your report."},
{k:"code",t:"Fix it",b:["Bring the healthy recording down to 12,000 a second so the comparison is fair."],
code:[
['from scipy.signal import decimate',"Brings in a tool that lowers the sampling rate safely."],
['',""],
['fs = 12000',"`fs` is the usual short name for sampling rate. You'll use it a lot."],
['healthy = decimate(healthy_raw, 4)',"Smooths the signal, then keeps every fourth value: 48,000 / 4 = 12,000. Skipping values without smoothing would create false vibrations."],
['print(len(healthy), round(len(healthy) / fs, 1))',"Checks the new length in seconds. File 97 is a shorter test, so expect about 5."]],
out:"60985 5.1"},
{k:"check",t:"Check the fix",key:"nHealthy",q:"How many measurements are left in the healthy recording?",ans:60985,tol:1,unit:"",
ok:"Good. Both recordings now use the same clock.",no:"It should be a quarter of 243,938. Check the 4 in `decimate`."},
{k:"save",m:"Correct the sampling rate of the healthy recordings"},
{k:"say",q:"How did you know the healthy recordings had a different sampling rate?",
a:"The healthy file had four times as many measurements for the same kind of ten-second test. At 12,000 a second it would have lasted 40 seconds, which made no sense. At 48,000 it came to 10. So I reduced it by four before comparing."}
]},

/* ---------------- 6 */
{id:"s6",part:1,min:60,title:"See the damage",
goal:"Make your first portfolio picture: healthy against damaged.",
steps:[
{k:"read",t:"Why the scale matters",b:["Put both plots on the same scale. If each plot picks its own, a quiet bearing can look as violent as a broken one. People who read plots for a living check this first."]},
{k:"code",t:"Draw both recordings",
code:[
['import numpy as np',"NumPy does fast maths on long lists. Everyone shortens it to `np`."],
['import matplotlib.pyplot as plt',"Matplotlib draws plots. Everyone calls it `plt`."],
['',""],
['n = 1200',"How many measurements to draw. At 12,000 a second, 1,200 is a tenth of a second."],
['time = np.arange(n) / fs',"Makes 0, 1, 2 and so on up to 1199, then divides by the sampling rate to get seconds."],
['',""],
['fig, (top, bottom) = plt.subplots(2, 1, figsize=(9, 5), sharex=True, sharey=True)',"Makes two plots, one above the other. `sharey=True` forces the same scale on both."],
['top.plot(time, healthy[:n])',"Draws the healthy bearing on the top plot."],
['top.set_title("Healthy bearing")',"A title, so the picture makes sense by itself."],
['bottom.plot(time, outer[:n], color="tab:red")',"Draws the damaged bearing underneath, in red."],
['bottom.set_title("Outer race damage")',"Title for the second plot."],
['bottom.set_xlabel("Time (seconds)")',"Labels the bottom axis, with its unit."],
['fig.supylabel("Acceleration (g)")',"One shared label for the side. 1 g is the pull of gravity."],
['fig.tight_layout()',"Tidies the spacing so nothing overlaps."],
['fig.savefig("healthy_vs_damaged.png", dpi=150)',"Saves the picture as a file you can put on GitHub."],
['plt.show()',"Shows it on the page."]],
plot:"time",see:"A quiet line on top and sharp bursts underneath.",
bad:[["NameError: name 'healthy'","Choose Runtime, then Run all, so the earlier cells run first."],["ValueError: x and y must have same first dimension","Make sure both `healthy` and `outer` have `[:n]` after them."]]},
{k:"check",t:"Count the bursts",key:"bursts",q:"Count the big bursts in the red plot. How many are there in this tenth of a second?",ans:10.7,tol:1.3,unit:"bursts",
ok:"You predicted about 107 knocks a second, so a tenth of a second should hold 10 or 11. You've just matched a hand calculation to a real machine by eye.",
no:"Count only the tall groups of spikes. You should land near 10 or 11."},
{k:"do",t:"Save the picture",list:["In Colab, click the folder icon on the left.","Find `healthy_vs_damaged.png`. Click the three dots beside it, then Download.","On your laptop, make a folder called `bearing project` and put it there. You'll upload it to GitHub in session 15."]},
{k:"save",m:"Plot healthy and damaged bearings on the same scale"},
{k:"say",q:"What does this picture show?",
a:"The healthy bearing gives a low, steady vibration. The damaged one gives a sharp burst about every nine thousandths of a second. That spacing matches a ball rolling over a pit in the outer race."}
]},

/* ---------------- 7 */
{id:"s7",part:1,min:45,title:"Put numbers on it",
goal:"Describe a vibration with two numbers: how strong it is and how spiky it is.",
steps:[
{k:"read",t:"Strong and spiky",b:[
"RMS tells you how strong the shaking is overall. You square every value, take the average, then take the square root. It's the same idea as the RMS voltage of mains power.",
"Kurtosis tells you how spiky it is. Smooth random shaking scores about 3. Quiet stretches with sudden sharp knocks score much higher."]},
{k:"quiz",t:"Predict first",q:"Which should have the higher kurtosis?",o:["The healthy bearing","The damaged bearing"],a:1,
why:"Your plot showed sharp bursts with quieter gaps between them. That's exactly what kurtosis picks up."},
{k:"code",t:"Measure both",
code:[
['from scipy.stats import kurtosis',"Brings in the spikiness measure."],
['',""],
['def describe(name, signal):',"A small tool that reports on any recording."],
['    rms = np.sqrt(np.mean(signal ** 2))',"Read it from the inside out: square, average, square root. `**` means to the power of."],
['    spiky = kurtosis(signal, fisher=False)',"`fisher=False` uses the version where normal random shaking scores 3."],
['    print(name, "RMS", round(rms, 3), "kurtosis", round(spiky, 1))',"Shows the name and both results on one line."],
['',""],
['describe("healthy", healthy)',"Reports on the healthy bearing."],
['describe("outer", outer)',"Reports on the damaged one."]],
out:"healthy RMS 0.071 kurtosis 2.8\nouter RMS 0.67 kurtosis 7.6"},
{k:"check",t:"Healthy bearing",key:"rmsH",q:"What RMS did you get for the healthy bearing?",ans:0.071,tol:0.003,unit:"g",ok:"Good. Now the damaged one.",no:"Make sure you used `healthy` and not `healthy_raw`."},
{k:"check",t:"Damaged bearing",key:"rmsO",q:"And the RMS for the outer race damage?",ans:0.67,tol:0.01,unit:"g",
ok:"That's over nine times stronger than the healthy bearing.",no:"Check that `outer` is file 130."},
{k:"quiz",t:"Think like an engineer",q:"Could you build the whole detector from strength alone?",o:["Yes, louder means damaged","It would warn you, but it couldn't say what is damaged"],a:1,
why:"A loose bolt or a heavier load can also make a machine shake harder. Strength says something may be wrong. The rhythm says what. You'll prove this in session 14."},
{k:"save",m:"Measure RMS and kurtosis for both bearings"},
{k:"say",q:"What do RMS and kurtosis tell you?",
a:"RMS is the overall strength of the vibration. Kurtosis is how spiky it is. Damage raised both here, but neither one tells me which part of the bearing is damaged."}
]},

/* ---------------- 8 */
{id:"s8",part:2,min:60,title:"Break a signal into its rhythms",
goal:"Understand a spectrum by building a signal where you already know the answer.",
steps:[
{k:"play",t:"Mix two vibrations",w:"mixer",b:["Any vibration can be split into simple waves of different speeds. A spectrum is the list of those waves and how strong each one is.",
"Move the sliders. The top plot shows the mixed vibration, which quickly gets hard to read. The bottom plot shows its spectrum, where each wave gets its own spike."]},
{k:"code",t:"Make your own spectrum tool",
code:[
['def spectrum(signal, fs):',"Give it a signal and its sampling rate."],
['    signal = signal - np.mean(signal)',"Centres the signal on zero, so a constant offset doesn't show up as a false spike."],
['    size = np.abs(np.fft.rfft(signal)) / len(signal) * 2',"`rfft` is the fast Fourier transform. It measures how much of each rhythm is present. The rest of the line scales it to real sizes."],
['    freq = np.fft.rfftfreq(len(signal), 1 / fs)',"Works out which frequency, in Hz, each value belongs to."],
['    return freq, size',"Hands back both lists: the frequencies and their strengths."]]},
{k:"code",t:"Test it on a known answer",b:["Never trust a new tool on real data first. Give it a signal you made yourself."],
code:[
['t = np.arange(0, 1, 1 / fs)',"One second of time, in steps of 1/12000."],
['mix = np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 120 * t)',"A wave at 50 Hz with size 1, plus one at 120 Hz with size 0.5."],
['freq, size = spectrum(mix, fs)',"Runs your tool and catches both lists."],
['top_two = np.argsort(size)[-2:]',"Finds where the two biggest spikes are."],
['print(freq[top_two], size[top_two].round(2))',"Shows their frequencies and sizes."]],
out:"[120.  50.] [0.5 1. ]"},
{k:"quiz",t:"Read the result",q:"What does the output tell you?",o:["Your tool found both hidden waves and their sizes","The signal lasts 120 seconds","The tool made an error of 0.5"],a:0,
why:"It found 120 Hz with size 0.5 and 50 Hz with size 1, exactly what you put in. Now you can trust it on a real bearing."},
{k:"save",m:"Add a spectrum function and test it on a known signal"},
{k:"say",q:"What is a spectrum, and how do you know yours works?",
a:"It shows which rhythms make up a signal and how strong each one is. I tested mine on a signal I built from 50 and 120 Hz waves, and it gave back those two frequencies with the right sizes."}
]},

/* ---------------- 9 */
{id:"s9",part:2,min:45,title:"Look for the knock and miss it",
goal:"Search the damaged bearing for 107 Hz, and understand why it's hiding.",
steps:[
{k:"quiz",t:"Predict first",q:"You expect 107 knocks a second. Where will the biggest spike in the spectrum be?",o:["At 107 Hz","Somewhere else"],a:1,
why:"Most people say 107, and it's a fair guess. Run the next cell and see."},
{k:"code",t:"Find the biggest spike",
code:[
['freq, size = spectrum(outer, fs)',"The spectrum of the damaged bearing."],
['print("Biggest spike at", round(freq[np.argmax(size)], 1), "Hz")',"`argmax` finds the position of the largest value. You then look up its frequency."]],
out:"Biggest spike at 3444.5 Hz"},
{k:"code",t:"See the whole picture",
code:[
['fig, (left, right) = plt.subplots(1, 2, figsize=(11, 4))',"Two plots side by side."],
['left.plot(freq, size)',"The full range on the left."],
['left.set_title("Everything up to 6,000 Hz")',"Title."],
['right.plot(freq, size)',"The same data on the right."],
['right.set_xlim(0, 400)',"Zooms in to 0 to 400 Hz, where the knock should be."],
['right.set_ylim(0, 0.02)',"Zooms in on the height as well, or you'd see nothing."],
['right.axvline(107.4, color="tab:red", linestyle="--")',"A dashed line where you predicted the knock."],
['right.set_title("Where the knock should be")',"Title."],
['fig.savefig("plain_spectrum.png", dpi=150)',"Saves it for your report."],
['plt.show()',"Shows it."]],
plot:"plain",see:"Tall spikes around 3,000 Hz, and almost nothing at the dashed line."},
{k:"check",t:"Where is the energy?",key:"plainPeak",q:"At what frequency was the biggest spike?",ans:3444.5,tol:1,unit:"Hz",
ok:"That's about 30 times higher than the knock you were looking for.",no:"Check you used `outer`, and that `fs` is 12000."},
{k:"read",t:"Why it's hiding",b:[
"Think of tapping a bell twice a second. You don't hear a low hum at two beats a second. You hear the bell's own high note, starting again with each tap.",
"The bearing does the same. Each knock makes the metal ring at thousands of Hz. The spectrum shows the ringing. The rhythm you want is in how often the ringing starts again.",
"A search that fails and tells you why is a useful result. Keep this plot, because it makes the next one mean something."]},
{k:"save",m:"Show that a plain spectrum hides the bearing knock"},
{k:"say",q:"Why couldn't you see 107 Hz in the plain spectrum?",
a:"Each knock is very short and makes the metal ring at a few thousand Hz. The energy sits at the ringing frequency. The 107 Hz is only how often the ringing restarts, so it barely shows."}
]},

/* ---------------- 10 */
{id:"s10",part:2,min:75,title:"Uncover the knock",
goal:"Use envelope analysis, the standard method for bearings, and find your number.",
steps:[
{k:"play",t:"Four moves",w:"envelope",b:["This is your real recording. Step through what the method does to it."]},
{k:"code",t:"Write the envelope tool",
code:[
['from scipy.signal import butter, sosfiltfilt, hilbert',"Three signal tools: design a filter, apply it, and find an outline."],
['',""],
['def envelope(signal):',"Give it a vibration and get back the outline of its ringing."],
['    band = butter(4, [2000, 5000], btype="bandpass", fs=fs, output="sos")',"Designs a filter that keeps only 2,000 to 5,000 Hz, where the metal rings. The rest is removed."],
['    ringing = sosfiltfilt(band, signal)',"Applies it forwards and backwards, so the bursts don't shift in time."],
['    return np.abs(hilbert(ringing))',"Traces the outer edge of the ringing: high during a knock, low between knocks."]]},
{k:"code",t:"Find its strongest rhythm",
code:[
['def strongest(signal, low=20, high=400):',"Looks for the biggest spike between 20 and 400 Hz. Those limits are used unless you give others."],
['    freq, size = spectrum(envelope(signal), fs)',"Your two tools together: outline first, then its spectrum."],
['    keep = (freq > low) & (freq < high)',"Marks the frequencies in the range you care about."],
['    return freq[keep][np.argmax(size[keep])]',"Hands back the frequency of the tallest spike in that range."],
['',""],
['print(round(strongest(outer), 1))',"Try it on the damaged bearing."]],
out:"107.6"},
{k:"check",t:"The moment of truth",key:"envOuter",q:"What frequency did you find?",ans:107.6,tol:0.25,unit:"Hz",
ok:"You predicted 107.4 from the bearing's shape and found 107.6 in a real machine. That's within 0.2 percent. The small gap comes from the speed being approximate and the balls slipping a little.",
no:"Check the filter limits, 2000 and 5000, and that you passed in `outer`."},
{k:"code",t:"Draw the proof",b:["This is the most important picture in your project."],
code:[
['fig, (top, bottom) = plt.subplots(2, 1, figsize=(9, 5), sharex=True, sharey=True)',"Two plots with the same scales, so the comparison is fair."],
['for axis, signal, title in [(top, healthy, "Healthy"), (bottom, outer, "Outer race damage")]:',"One loop draws both plots, taking three things each time."],
['    freq, size = spectrum(envelope(signal), fs)',"The envelope spectrum of this bearing."],
['    axis.plot(freq, size)',"Draws it."],
['    axis.axvline(107.4, color="tab:red", linestyle="--")',"Your prediction, as a dashed line."],
['    axis.set_title(title)',"Names the plot."],
['bottom.set_xlim(10, 400)',"Starts at 10 Hz to skip the steady part near zero. The top plot follows, because they share axes."],
['bottom.set_xlabel("Frequency (Hz)")',"Labels the axis."],
['fig.tight_layout()',"Tidies the spacing."],
['fig.savefig("envelope_spectrum.png", dpi=150)',"Saves it."],
['plt.show()',"Shows it."]],
plot:"env",see:"A tall spike on the dashed line for the damaged bearing, with more at 215 and 323 Hz. The healthy plot is nearly flat."},
{k:"quiz",t:"Those extra spikes",q:"Why are there also spikes near 215 and 323 Hz?",o:["There are three separate faults","They're 2 and 3 times the knock rate, because a sharp repeated knock isn't a smooth wave"],a:1,
why:"They're called harmonics. A row of evenly spaced spikes is strong evidence of a repeating impact, so they support your result."},
{k:"save",m:"Find the outer race knock with envelope analysis"},
{k:"say",q:"Explain envelope analysis without using any maths.",
a:"Each knock makes the metal ring like a bell. I keep only the ringing, trace its outline so each knock becomes one bump, then measure how often the bumps repeat. That rate tells me which part is damaged."}
]},

/* ---------------- 11 */
{id:"s11",part:2,min:60,title:"Prove it from the bearing's shape",
goal:"Work out every knock rate from measurements, then test a second kind of damage.",
steps:[
{k:"play",t:"Watch the cage",w:"bearing",b:["The cage holds the balls apart. For each turn of the shaft it goes round only about 0.4 of a turn. Turn the bearing slowly by hand and compare the mark on the shaft with one ball."]},
{k:"read",t:"The idea behind the formula",b:[
"The balls roll between a still ring and a turning ring, so they travel at a speed in between. For this bearing it's 0.398 of the shaft's speed.",
"Outer race damage stays still. In one shaft turn, 0.398 x 9 balls pass it. That's 3.585 knocks.",
"Inner race damage turns with the shaft, so it runs into balls faster. The difference in speed is 1 - 0.398 = 0.602, and 0.602 x 9 = 5.415 knocks."]},
{k:"code",t:"Calculate it yourself",b:["These are the published sizes of this bearing, a 6205 made by SKF."],
code:[
['balls = 9',"The number of balls."],
['ball_size = 0.3126',"The width of one ball, in inches."],
['pitch = 1.537',"The width of the circle that runs through the ball centres, in inches."],
['ratio = ball_size / pitch',"How big the balls are compared with their path. Inches cancel out, so millimetres would give the same answer."],
['',""],
['per_turn = {',"Curly brackets make a dictionary: values you look up by name instead of position."],
['    "outer": balls / 2 * (1 - ratio),',"Knocks per turn for outer race damage."],
['    "inner": balls / 2 * (1 + ratio),',"The same with a plus sign, because the inner race moves."],
['    "ball": pitch / ball_size * (1 - ratio ** 2),',"For a damaged ball, which hits both races each time it spins."],
['}',"Ends the dictionary."],
['for part, value in per_turn.items():',"Goes through each name and its value."],
['    print(part, round(value, 3), round(knock_rate(1797, value), 1), "Hz")',"Shows knocks per turn, then knocks per second at 1,797 rpm."]],
out:"outer 3.585 107.4 Hz\ninner 5.415 162.2 Hz\nball 4.713 141.2 Hz"},
{k:"check",t:"Your next target",key:"predInner",q:"How many Hz should inner race damage give?",ans:162.2,tol:0.2,unit:"Hz",ok:"That's a prediction for a recording you haven't opened yet.",no:"Check the plus sign on the inner line."},
{k:"code",t:"Test the prediction",b:["File 105 has a pit in the inner race."],
code:[
['inner = load(105)',"Loads a new recording."],
['print(round(strongest(inner), 1))',"Uses the same tool with no changes."]],
out:"161.7"},
{k:"check",t:"What did you find?",key:"envInner",q:"What frequency came out?",ans:161.7,tol:0.3,unit:"Hz",
ok:"You predicted 162.2 and found 161.7. The same method has now found two different faults, so it wasn't luck.",no:"Check that you loaded 105."},
{k:"code",t:"Now try a damaged ball",b:["File 118 has damage on a ball. You'd expect 141.2 Hz."],
code:[
['ball = load(118)',"Loads the recording."],
['print(round(strongest(ball), 1))',"Same tool again."]],
out:"215.4"},
{k:"read",t:"It didn't work, and that's fine",b:[
"215.4 isn't 141.2. Ball damage is much harder to find, because a rolling ball keeps tilting and the pit often misses the races.",
"Don't hide this. Saying clearly what your method can't do is one of the things that makes a report worth trusting."]},
{k:"save",m:"Derive knock rates from bearing geometry and test the inner race"},
{k:"say",q:"Why is the inner race rate higher than the outer race rate?",
a:"Outer race damage stays still and waits for balls to pass. Inner race damage turns with the shaft, faster than the balls, so it catches up with them and meets more balls in each turn."}
]},

/* ---------------- 12 */
{id:"s12",part:3,min:75,title:"Score every second",
goal:"Turn your method into a number a computer can judge, for 28 recordings.",
steps:[
{k:"read",t:"From a picture to a score",b:[
"You can see a spike by eye, but a detector needs a number. So ask: how tall is the spike at the place I predicted, compared with a typical value nearby?",
"A score of 2 means nothing special. A score of 50 means the spike stands 50 times above the background."]},
{k:"code",t:"Write the score",
code:[
['def knock_score(piece, rpm, per_turn):',"Give it some vibration, the motor speed and the knocks per turn you're checking for."],
['    freq, size = spectrum(envelope(piece), fs)',"The envelope spectrum again."],
['    target = knock_rate(rpm, per_turn)',"Where the spike should be. This is your function from session 3."],
['    near = (freq > target * 0.98) & (freq < target * 1.02)',"Looks 2 percent either side, because the speed is approximate and the balls slip."],
['    around = (freq > 20) & (freq < 400)',"The wider area used to judge what's normal."],
['    return size[near].max() / np.median(size[around])',"The tallest value near the target, divided by the typical value around it."]]},
{k:"code",t:"List the recordings",b:["Small damage is 0.007 inches wide. Big damage is 0.021 inches. They're different bearings, which will matter in the next session."],
code:[
['recordings = {',"A dictionary: each name leads to four file numbers."],
['    "healthy": [97, 98, 99, 100],',"Four healthy runs, one at each motor speed."],
['    "outer small": [130, 131, 132, 133],',"Small pit in the outer race."],
['    "inner small": [105, 106, 107, 108],',"Small pit in the inner race."],
['    "ball small": [118, 119, 120, 121],',"Small pit on a ball."],
['    "outer big": [234, 235, 236, 237],',"Bigger pit in a different outer race."],
['    "inner big": [209, 210, 211, 212],',"Bigger pit in a different inner race."],
['    "ball big": [222, 223, 224, 225],',"Bigger pit on a different ball."],
['}',"Ends the dictionary."]]},
{k:"code",t:"Score them all",b:["This cell downloads 22 more files to Google's computer, so give it a minute or two. It doesn't use your own data for the recordings."],
code:[
['import pandas as pd',"Pandas handles tables, like a spreadsheet you control with code."],
['',""],
['rows = []',"An empty list. Each row of your table will go in here."],
['for name, numbers in recordings.items():',"Goes through each kind of bearing."],
['    for number, rpm in zip(numbers, speeds):',"Pairs each file with its motor speed. `zip` joins two lists like the teeth of a zip."],
['        signal = load(number)',"Loads the recording."],
['        if name == "healthy":',"Only the healthy files have the sampling rate problem."],
['            signal = decimate(signal, 4)',"The fix from session 5."],
['        for start in range(0, len(signal) - fs + 1, fs):',"Steps through the recording one second at a time."],
['            piece = signal[start:start + fs]',"Cuts out that second."],
['            rows.append({',"Adds one row to the list."],
['                "name": name, "kind": name.split()[0], "file": number,',"What it is. `split()[0]` keeps the first word, so outer small becomes outer."],
['                "outer": knock_score(piece, rpm, per_turn["outer"]),',"How strongly it knocks at the outer race rate."],
['                "inner": knock_score(piece, rpm, per_turn["inner"]),',"And at the inner race rate."],
['                "rms": np.sqrt(np.mean(piece ** 2)),',"Its strength, for session 14."],
['                "kurtosis": kurtosis(piece, fisher=False),',"Its spikiness, for session 14."],
['            })',"Closes the row."],
['',""],
['table = pd.DataFrame(rows)',"Turns the list of rows into a table."],
['print(len(table))',"How many one-second pieces you have."],
['table.groupby("name")[["outer", "inner"]].median().round(1)',"The middle score for each kind. The last line of a cell shows itself, so you don't need `print`."]],
out:"275\n             outer  inner\nname                     \nball big       3.3    7.8\nball small     3.5    4.3\nhealthy        2.0    1.8\ninner big      1.8   32.8\ninner small    1.8   43.7\nouter big     30.4    2.3\nouter small   73.1    1.7",
bad:[["KeyError: 'X099_DE_time'","Check the label line in your `load` function."],["It has run for over five minutes","The university's site may be slow. Click the stop button and run the cell again. Files you already have won't download twice."],["IndentationError","This cell has loops inside loops. Compare the spaces at the start of each line with the app."]]},
{k:"check",t:"How many pieces?",key:"pieces",q:"What number was printed above the table?",ans:275,tol:0,unit:"",ok:"You have 275 one-second samples, each with its own scores.",no:"Check that all seven kinds are listed, with four files each."},
{k:"read",t:"Read your table",b:["Outer race damage scores high in the outer column and low in the inner one. Inner race damage does the opposite. Healthy bearings score about 2 in both.",
"Your score doesn't just say something is wrong. It says where."]},
{k:"save",m:"Score 275 one-second samples from 28 recordings"},
{k:"say",q:"What does a knock score of 40 mean?",
a:"At the exact frequency where that damage should show up, the vibration is 40 times stronger than the typical level around it. Healthy bearings score about 2."}
]},

/* ---------------- 13 */
{id:"s13",part:3,min:60,title:"Set the rule and test it honestly",
goal:"Choose a threshold, then judge damaged bearings your code hasn't met.",
steps:[
{k:"read",t:"Practice and test",b:[
"If you practise on past questions and then sit the same questions in the exam, a high mark proves nothing. Detectors work the same way.",
"So you'll set your rule using the small-damage bearings only. Then you'll test it once on the big-damage bearings, which are physically different."]},
{k:"code",t:"Split the table",
code:[
['is_test = table["name"].str.contains("big") | table["file"].isin([99, 100])',"Marks the test rows: every bearing with big damage, plus two healthy recordings. The | means or."],
['practice = table[~is_test]',"Everything else is for practice. The ~ means not."],
['test = table[is_test].copy()',"The test rows. `.copy()` lets you add to them safely."],
['print(len(practice), len(test))',"Counts both groups."]],
out:"135 140"},
{k:"play",t:"Choose your threshold",w:"threshold",b:["These dots are the real practice scores. Anything to the right of your line counts as race damage.",
"Lower catches more damage. Higher gives fewer false alarms. Which mistake would cost a factory more?"]},
{k:"code",t:"Write the rule",b:["Use the threshold you just chose in place of the number here."],
code:[
['threshold = {T}',"Your choice, made before seeing any test result."],
['',""],
['def decide(row):',"Takes one row of the table and gives a verdict."],
['    if max(row["outer"], row["inner"]) < threshold:',"If neither score is high enough, there's no sign of race damage."],
['        return "no race fault"',"That's the verdict."],
['    if row["outer"] > row["inner"]:',"Otherwise, whichever score is bigger wins."],
['        return "outer"',"Outer race damage."],
['    return "inner"',"Or inner race damage."]]},
{k:"code",t:"Run the test",b:["Run this once. If you keep adjusting the threshold after seeing the answer, it stops being a test."],
code:[
['test["verdict"] = test.apply(decide, axis=1)',"Applies your rule to every test row. `axis=1` means go row by row."],
['pd.crosstab(test["name"], test["verdict"])',"Counts the verdicts for each kind of bearing."]],
out:"{CROSSTAB}",
see:"Kinds of bearing down the side and your verdicts across the top. If a column had no verdicts, it won't appear."},
{k:"check",t:"Outer race",key:"hitOuter",q:"Of the 40 outer big samples, how many got the verdict outer?",dyn:"hitOuter",unit:"of 40",ok:"These bearings weren't used to set your rule, so this result counts.",no:"Read across the outer big row to the outer column."},
{k:"check",t:"Inner race",key:"hitInner",q:"Of the 40 inner big samples, how many got the verdict inner?",dyn:"hitInner",unit:"of 40",ok:"Good. The rule tells the two faults apart.",no:"Read across the inner big row to the inner column."},
{k:"check",t:"False alarms",key:"falseH",q:"Of the 20 healthy samples, how many were wrongly called damaged?",dyn:"falseH",unit:"of 20",ok:"Noted. That goes in your report too.",no:"Add up the healthy row, leaving out the no race fault column. If there's nothing else in the row, the answer is 0."},
{k:"check",t:"What it misses",key:"missBall",q:"Of the 40 ball big samples, how many got no race fault?",dyn:"missBall",unit:"of 40",
ok:"Your detector isn't built to find ball damage, and now you can say so with a number.",no:"Read across the ball big row to the no race fault column."},
{k:"save",m:"Test the detector on bearings it has not seen"},
{k:"say",q:"Why should anyone trust your result?",
a:"I set the rule using bearings with small damage and tested it once on different bearings with bigger damage. I also report what it misses: it finds race damage but not ball damage. And all the healthy recordings come from one test rig, so I'd want more healthy machines before using it for real."}
]},

/* ---------------- 14 */
{id:"s14",part:3,min:75,title:"Catch a model that cheats",
goal:"Train a machine learning model that looks perfect, then watch it fail.",
steps:[
{k:"read",t:"Why do this at all",b:[
"Someone will ask why you didn't just use AI. This session gives you a real answer.",
"You'll train a small model on strength and spikiness only, with no bearing physics. You'll test it the easy way first, then the honest way."]},
{k:"code",t:"The easy test",
code:[
['from sklearn.tree import DecisionTreeClassifier',"A decision tree: a model that learns a set of yes or no questions."],
['from sklearn.model_selection import train_test_split',"A tool that splits data at random."],
['',""],
['columns = ["rms", "kurtosis"]',"The only two things the model may look at."],
['learn, check = train_test_split(practice, test_size=0.3, random_state=0, stratify=practice["kind"])',"Holds back 30 percent at random. `random_state=0` gives the same split every time, and `stratify` keeps the mix of kinds even."],
['tree = DecisionTreeClassifier(max_depth=3, random_state=0)',"A small tree, at most three questions deep."],
['tree.fit(learn[columns], learn["kind"])',"Learns from the examples and their right answers."],
['print(tree.score(check[columns], check["kind"]))',"The share it gets right on the held-back rows. 1.0 means all of them."]],
out:"1.0"},
{k:"quiz",t:"Is it really perfect?",q:"The held-back rows are other seconds from the same recordings. What does 100 percent prove?",
o:["It will work on any motor","It can recognise recordings it has already heard"],a:1,
why:"One second of a recording is almost the same as the next. The model saw part of each recording, then was tested on the rest of it. This is called data leakage, and it makes many student projects look better than they are."},
{k:"code",t:"The honest test",
code:[
['tree.fit(practice[columns], practice["kind"])',"Trains again, now with all the practice rows."],
['print(round(tree.score(test[columns], test["kind"]), 2))',"Tests on the bearings with big damage, which it hasn't met."],
['pd.crosstab(test["kind"], tree.predict(test[columns]))',"Shows which kinds it mixes up."]],
out:"0.65\ncol_0    ball  healthy  outer\nkind                         \nball       31        0      9\nhealthy     0       20      0\ninner       0        0     40\nouter       0        0     40"},
{k:"check",t:"The real score",key:"mlNew",q:"What share did it get right on new bearings?",ans:0.65,tol:0.04,unit:"",
ok:"It fell from 1.0 to 0.65. It called all 40 inner race samples outer.",no:"Use the first number printed, between 0 and 1. A difference of a few hundredths is fine."},
{k:"read",t:"What it really learned",b:[
"In practice, the outer race damage was the loudest. So the model learned that loud means outer. The new inner race damage was loud too, and it was fooled.",
"Your rule wasn't fooled, because it looks for a rhythm that comes from the bearing's shape. That still holds when the damage gets louder.",
"Machine learning isn't bad. It needs varied data and an honest test, and here two inputs weren't enough. That's a mature answer to give in an interview."]},
{k:"save",m:"Compare with a decision tree and show the effect of leakage"},
{k:"say",q:"Why not just use machine learning?",
a:"I tried it. A small model scored 100 percent on random held-back samples but about 65 percent on new bearings, because it had learned how loud each recording was. My rule uses the bearing's geometry, so it still found the race damage."}
]},

/* ---------------- 15 */
{id:"s15",part:4,min:60,title:"Tidy up your GitHub",
goal:"Make your repo easy for a stranger to follow in two minutes.",
steps:[
{k:"read",t:"Who will read it",b:["A lecturer or recruiter will give this a minute or two. They'll look at the README, then the pictures, and maybe the notebook. Make each one easy to find.",
"This is how your repo should look at the end:"],
tree:["bearing-fault-detection/","  README.md                 the front page","  bearing_faults.ipynb      your code and plots","  report.pdf                two pages","  images/","    healthy_vs_damaged.png","    plain_spectrum.png","    envelope_spectrum.png"]},
{k:"do",t:"Add headings to your notebook",b:["Headings let people jump to the part they want."],
list:["In Colab, move your mouse between two cells and click + Text.","Type `## 1. Load the recordings` and press Shift and Enter. The two # marks make a heading.",
"Add one before each main part: load, compare, plain spectrum, envelope, detector, machine learning, limits.",
"Under each heading, write one or two sentences on what you did and why. Your session notes in this app will help.",
"Delete the practice cells you don't need, such as Hello, bearing. Keep every function."]},
{k:"do",t:"Prove it runs from zero",b:["If it only works on your screen, it isn't finished."],
list:["Choose Runtime, then Restart session and run all.","Wait until every cell has finished.","If a cell fails, you've probably deleted something it needs. Put that cell back above it."],
see:"All the plots and numbers appear again with no red errors."},
{k:"do",t:"Upload your pictures",list:[
"In Colab's folder icon, download `plain_spectrum.png` and `envelope_spectrum.png`, as you did in session 6.",
"On your laptop, put all three pictures in a folder named `images`.",
"Open your repo on GitHub. Click Add file, then Upload files.",
"Drag the whole `images` folder onto the page.",
"In the message box type `Add result plots`, then click Commit changes."],
see:"An `images` folder in your list of files.",
bad:[["The pictures aren't in a folder","Open one on GitHub, click the pencil, and type `images/` in front of its name."]]},
{k:"read",t:"What to leave out",b:["Don't upload the .mat recordings. They belong to the university and they're large. Your loader downloads them, and your README links to the source.",
"Never put passwords, keys, your phone number or your home address in a public repo."]},
{k:"save",m:"Organise the notebook with headings and notes"},
{k:"say",q:"How would someone repeat your work?",
a:"They open the notebook in Colab and choose Run all. It downloads the recordings from the university, then produces every number and plot in my report."}
]},

/* ---------------- 16 */
{id:"s16",part:4,min:60,title:"Write the front page",
goal:"Turn your results into a README people will read to the end.",
steps:[
{k:"read",t:"What a README is for",b:["It answers four questions quickly: what is this, what did you find, how did you do it, and what are its limits. Put the result near the top."]},
{k:"open",t:"Write three things in your own words",doc:"own",b:["Your README, report, LinkedIn post and CV lines are drafted from the results you've typed into this app. Your own words turn them from a template into your project."]},
{k:"open",t:"Get your README draft",doc:"readme",b:["Read it slowly. Change anything that doesn't sound like you, and delete anything you couldn't explain."]},
{k:"do",t:"Put it on GitHub",list:[
"In the README draft, press Send, and email or message it to yourself.",
"On your laptop, open your repo and click `README.md`, then the pencil.",
"Delete what's there and paste your draft.",
"Click Preview to check that the pictures show.",
"Click Commit changes, type `Write the README`, and confirm."],
see:"Your project, explained, with pictures, on its front page.",
bad:[["A picture shows as a broken icon","The name must match exactly, including capitals. Check the `images` folder."]]},
{k:"do",t:"Add the finishing touches",list:[
"On your repo's main page, click the gear beside About.",
"Add these topics: `vibration-analysis`, `mechanical-engineering`, `python`, `signal-processing`.",
"On your GitHub profile, click Customize your pins and pin this repo."]},
{k:"say",q:"Someone has 20 seconds. What should they learn from your README?",
a:"That I found bearing damage by matching a calculated knock rate to real vibration data, tested it on bearings the code hadn't met, and was clear about what it misses."}
]},

/* ---------------- 17 */
{id:"s17",part:4,min:120,title:"Write the two-page report",
goal:"Explain your project the way an engineer would, in two pages.",
steps:[
{k:"read",t:"Why write a report too",b:["The README is for anyone. The report is for lecturers and graduate schools. It shows you can state a problem, a method, a result and its limits.",
"This is the longest session, so split it over two days if you like. Write for an hour, then edit with fresh eyes."]},
{k:"open",t:"Open your report outline",doc:"report",b:["The outline has your numbers in place and a prompt for each section. Send it to your laptop and paste it into a Google Doc."]},
{k:"do",t:"Write it section by section",list:[
"Problem: 3 or 4 sentences. Why bearing faults matter and what you set out to do.",
"Data: where it came from, how it was recorded, and the sampling rate problem you fixed.",
"Method: the knock calculation, envelope analysis and the score. Include the formula.",
"Results: your main plot and a small table. Say what each one shows.",
"Limits: ball damage, damage that was cut on purpose, one test rig.",
"Next: one real step, such as trying it on a fan with a borrowed sensor."]},
{k:"do",t:"Edit it down",list:[
"Read it out loud. Rewrite any sentence you stumble over.",
"Give every number a unit and every plot a caption.",
"Check each result against your notebook.",
"Cut it to two pages. Keep the text at 11 point and remove words instead."]},
{k:"do",t:"Publish it",list:[
"In Google Docs, choose File, then Download, then PDF.",
"Name it `report.pdf`.",
"On GitHub, click Add file, then Upload files. Drag it in and commit with the message `Add project report`."]},
{k:"say",q:"What's the weakest part of your project?",
a:"The faults were cut into the bearings on purpose, and every recording comes from one test rig. Real damage grows slowly and looks messier. My next step is to try the same code on a machine I can measure myself."}
]},

/* ---------------- 18 */
{id:"s18",part:4,min:75,title:"Put it in front of people",
goal:"Add it to LinkedIn and your CV, and use it to open a door with a lecturer.",
steps:[
{k:"open",t:"Add it to LinkedIn",doc:"linkedin",b:["The Projects section stays on your profile, so it matters more than a post."]},
{k:"do",t:"Where it goes",list:[
"On your LinkedIn profile, click Add profile section, then Recommended, then Add projects.",
"Paste the name and description. Add your repo link as media.",
"Under skills, add only what you used: Python, vibration analysis, signal processing."],
bad:[["You can't find Projects","LinkedIn moves its menus. Look for Projects under Recommended or Additional."]]},
{k:"open",t:"Write a post",doc:"post",b:["Attach your envelope spectrum picture. Talk about what surprised you, not how excited you are."]},
{k:"open",t:"Add it to your CV",doc:"cv",b:["Two lines are enough. Each says what you did, how, and what came out."]},
{k:"open",t:"Message three lecturers",doc:"lecturer",b:["Choose people who teach vibrations, machine design, controls or maintenance. Send each one separately and change a sentence so it fits their work."]},
{k:"read",t:"Be ready for this question",b:["Someone may ask how much help you had. Tell the truth: you followed a guided plan, typed and ran the code yourself, and can explain every step. Then prove it by explaining one.",
"Go back through the Explain it cards in this app before any interview."]},
{k:"say",q:"Tell me about a project you're proud of.",
a:"I built a program that finds damage in motor bearings from vibration recordings. I calculated how often the damage should knock from the bearing's shape, then found it in real data to within 0.2 percent. The interesting part was that a normal spectrum hides it, so I had to learn envelope analysis. I tested it on bearings it hadn't met, and I can tell you exactly what it misses."}
]}
]}];
if(typeof module!=='undefined')module.exports=window.PROJECTS;
