import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Same paycheck, two money habits, and a very different future.", k='Q', icon='coin', head='SAME PAYCHECK', emo=0.85)
a("Most people spend first, and save whatever is left. Wealth builders do the opposite: they save first, automatically.", k='V', tl='MOST PEOPLE', top=["SPEND FIRST,", "SAVE WHAT'S LEFT"], bl='WEALTH BUILDERS', bot=["SAVE FIRST,", "SPEND WHAT'S LEFT"], at='Wealth')
a("Many people pay only the minimum on a credit card, where interest averages over twenty percent a year. Wealth builders pay it in full.", k='V', tl='MOST PEOPLE', top=["PAY THE MINIMUM", "20%+ INTEREST"], bl='WEALTH BUILDERS', bot=["PAY IT IN FULL", "EVERY MONTH"], at='Wealth')
a("More than one in three adults could not cover a four hundred dollar surprise with cash, so builders keep an emergency fund first.", k='V', tl='1 IN 3 ADULTS', top=["NO CUSHION", "CAN'T COVER $400"], bl='WEALTH BUILDERS', bot=["EMERGENCY FUND", "COMES FIRST"], at='builders')
a("Many people upgrade their lifestyle with every raise. Builders save part of the raise first.", k='V', tl='MOST PEOPLE', top=["RAISE = BIGGER", "LIFESTYLE"], bl='WEALTH BUILDERS', bot=["SAVE PART OF", "THE RAISE FIRST"], at='Builders')
a("Small habits, repeated for years, make the big gap.", k='I', icon='growth', head='SMALL HABITS', sub='REPEATED FOR YEARS')
a("Which habit will you start today? Comment one below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT ONE', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Same Paycheck, Two Money Habits', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['Federal Reserve Board, Economic Well-Being of U.S. Households in 2025 (published 13 May 2026): 63% of adults would cover a $400 emergency expense with cash or its equivalent, so more than one in three would not',
                 'Federal Reserve G.19 Consumer Credit / FRED TERMCBCCINTNS: commercial-bank credit card interest rate about 21-22% in 2026; NerdWallet: What Is the Average Credit Card Interest Rate',
                 'Pay-yourself-first / automatic saving: CFPB and Investopedia guidance on automating savings (habit advice, no return promised)'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
